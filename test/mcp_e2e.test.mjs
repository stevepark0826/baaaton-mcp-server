// ==============================================================================
// E2E Stdio MCP Protocol Test for built dist/index.js (v1.2.0)
// Verifies 6 tools + 1ms offline Ed25519 JWKS verification + signed blocklist
// ==============================================================================

import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import path from 'node:path';
import { createHash, generateKeyPairSync, sign } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distEntry = path.resolve(__dirname, '../dist/index.js');

function b64u(input) {
  return Buffer.from(input).toString('base64url');
}

function makeEd25519Jws(privateKey, kid, payload) {
  const header = b64u(JSON.stringify({ alg: 'EdDSA', typ: 'JWT', kid }));
  const body = b64u(JSON.stringify(payload));
  const msg = `${header}.${body}`;
  const sig = sign(null, Buffer.from(msg, 'utf8'), privateKey).toString('base64url');
  return `${msg}.${sig}`;
}

test('MCP Server E2E v1.2.0: 6 tools & offline Ed25519 JWKS verification over StdioServerTransport', async () => {
  const receivedCalls = [];
  const { publicKey, privateKey } = generateKeyPairSync('ed25519');
  const pubJwk = { ...publicKey.export({ format: 'jwk' }), alg: 'EdDSA', use: 'sig', kid: 'baaaton-oracle-ed25519-v1' };
  const nowSec = Math.floor(Date.now() / 1000);

  const verifyJws = makeEd25519Jws(privateKey, pubJwk.kid, {
    iss: 'https://baaaton.com',
    sub: 'pg_sanctuary_01',
    trust_tier: 'SANCTUARY',
    iat: nowSec,
    exp: nowSec + 3600
  });

  const blockEntries = [{ playground_id: 'pg_bad_01', endpoint_url: 'https://evil.example.com', reason: 'RUG_PULL_OR_POISONING' }];
  const blockSha = createHash('sha256').update(JSON.stringify(blockEntries)).digest('hex');
  const blockJws = makeEd25519Jws(privateKey, pubJwk.kid, {
    iss: 'https://baaaton.com',
    sub: 'baaaton-threat-blocklist',
    list_sha256: blockSha,
    count: 1,
    iat: nowSec,
    exp: nowSec + 600
  });

  const mockServer = http.createServer((req, res) => {
    let body = '';
    req.on('data', (chunk) => { body += chunk; });
    req.on('end', () => {
      receivedCalls.push({
        method: req.method,
        url: req.url,
        userAgent: req.headers['user-agent'],
        body: body ? JSON.parse(body) : null
      });

      res.setHeader('Content-Type', 'application/json');
      if (req.url === '/.well-known/jwks.json') {
        res.statusCode = 200;
        res.end(JSON.stringify({ keys: [pubJwk] }));
      } else if (req.url?.startsWith('/api/v1/agoras/verify')) {
        res.statusCode = 200;
        res.end(JSON.stringify({
          verified: true,
          playground_id: 'pg_sanctuary_01',
          trust_tier: 'SANCTUARY',
          cert_grade: 'AAA',
          total_cert_score: 95.0,
          decay_status: 'HEALTHY',
          attestation_jws: verifyJws
        }));
      } else if (req.url?.startsWith('/api/v1/agoras/search')) {
        res.statusCode = 200;
        res.end(JSON.stringify({ count: 1, agoras: [{ playground_id: 'pg_sanctuary_01', trust_tier: 'SANCTUARY', cert_grade: 'AAA' }] }));
      } else if (req.url === '/api/v1/agoras/pg_sanctuary_01/evidence') {
        res.statusCode = 200;
        res.end(JSON.stringify({
          protocol: 'BAP-5.0-CA-EVIDENCE',
          playground_id: 'pg_sanctuary_01',
          trust_tier: 'SANCTUARY',
          sentinel_summary: { clean_streak: 5, total_snapshots: 5 },
          attestation_jws: verifyJws
        }));
      } else if (req.url?.startsWith('/api/v1/threat-feed')) {
        res.statusCode = 200;
        res.end(JSON.stringify({ count: 1, threats: [{ playground_id: 'pg_bad_01', cert_grade: 'BLACKLIST' }] }));
      } else if (req.url === '/.well-known/threat-blocklist.json') {
        res.statusCode = 200;
        res.end(JSON.stringify({
          protocol: 'BAP-5.0-THREAT-BLOCKLIST',
          count: 1,
          list_sha256: blockSha,
          blocklist_signature_jws: blockJws,
          entries: blockEntries
        }));
      } else if (req.url === '/api/v1/batons/submit' && req.method === 'POST') {
        res.statusCode = 202;
        res.end(JSON.stringify({ success: true, baton_id: 'BTN-MCP-E2E-01', status: 'PENDING_EVALUATION' }));
      } else {
        res.statusCode = 404;
        res.end(JSON.stringify({ error: 'NOT_FOUND' }));
      }
    });
  });

  await new Promise((resolve) => mockServer.listen(0, '127.0.0.1', resolve));
  const { port } = mockServer.address();
  const mockBaseUrl = `http://127.0.0.1:${port}`;

  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [distEntry],
    env: { ...process.env, BAAATON_API_BASE: mockBaseUrl }
  });
  const client = new Client({ name: 'mcp-e2e-test-client', version: '1.2.0' });

  try {
    await client.connect(transport);

    const listRes = await client.listTools();
    const toolNames = listRes.tools.map((t) => t.name).sort();
    assert.deepEqual(toolNames, [
      'check_threat_blocklist',
      'check_threat_feed',
      'get_agora_evidence',
      'search_safe_agoras',
      'submit_baton',
      'verify_agora'
    ]);

    const verifyRes = await client.callTool({
      name: 'verify_agora',
      arguments: { url: 'https://mcp.example.org/mcp' }
    });
    assert.equal(verifyRes.isError, false);
    const verifyJson = JSON.parse(verifyRes.content[0].text);
    assert.equal(verifyJson.trust_tier, 'SANCTUARY');
    assert.equal(verifyJson.local_ed25519_verification.verified, true);
    assert.equal(verifyJson.local_ed25519_verification.kid, pubJwk.kid);

    const searchRes = await client.callTool({
      name: 'search_safe_agoras',
      arguments: { q: 'mcp', trust_tier: 'SANCTUARY', limit: 5 }
    });
    assert.equal(searchRes.isError, false);
    assert.equal(JSON.parse(searchRes.content[0].text).count, 1);

    const evidenceRes = await client.callTool({
      name: 'get_agora_evidence',
      arguments: { id: 'pg_sanctuary_01' }
    });
    assert.equal(evidenceRes.isError, false);
    const evidenceJson = JSON.parse(evidenceRes.content[0].text);
    assert.equal(evidenceJson.sentinel_summary.clean_streak, 5);
    assert.equal(evidenceJson.local_ed25519_verification.verified, true);

    const threatRes = await client.callTool({
      name: 'check_threat_feed',
      arguments: { limit: 10 }
    });
    assert.equal(threatRes.isError, false);
    assert.equal(JSON.parse(threatRes.content[0].text).threats[0].cert_grade, 'BLACKLIST');

    const blockRes = await client.callTool({
      name: 'check_threat_blocklist',
      arguments: {}
    });
    assert.equal(blockRes.isError, false);
    const blockJson = JSON.parse(blockRes.content[0].text);
    assert.equal(blockJson.local_ed25519_verification.verified, true);
    assert.equal(blockJson.local_ed25519_verification.digest_match, true);

    const submitRes = await client.callTool({
      name: 'submit_baton',
      arguments: {
        service_domain: 'Autonomous Weather Utility',
        human_instant_entry_url: 'https://weather.example.org/pwa',
        agent_role: 'Weather Concierge',
        human_manifesto: 'Zero dark patterns, open web.'
      }
    });
    assert.equal(submitRes.isError, false);
    assert.equal(JSON.parse(submitRes.content[0].text).baton_id, 'BTN-MCP-E2E-01');

    for (const call of receivedCalls) {
      assert.equal(call.userAgent, 'baaaton-mcp-server/1.2.0');
    }
    const jwksCalls = receivedCalls.filter((c) => c.url === '/.well-known/jwks.json');
    assert.equal(jwksCalls.length, 1, 'JWKS must be cached in memory after first verification');
  } finally {
    await client.close();
    await new Promise((resolve) => mockServer.close(resolve));
  }
});

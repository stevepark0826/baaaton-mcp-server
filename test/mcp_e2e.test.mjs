// ==============================================================================
// E2E Stdio MCP Protocol Test for built dist/index.js
// Verifies tools/list (4 tools) and live tool invocation against mock HTTP server
// ==============================================================================

import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distEntry = path.resolve(__dirname, '../dist/index.js');

test('MCP Server E2E: tools/list & all 4 public tools over StdioServerTransport', async () => {
  const receivedCalls = [];

  // Spin up local mock HTTP server simulating https://baaaton.com public APIs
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
      if (req.url?.startsWith('/api/v1/agoras/verify')) {
        res.statusCode = 200;
        res.end(JSON.stringify({ verified: true, cert_grade: 'AAA', total_cert_score: 95.0, decay_status: 'HEALTHY' }));
      } else if (req.url?.startsWith('/api/v1/agoras/search')) {
        res.statusCode = 200;
        res.end(JSON.stringify({ count: 1, agoras: [{ playground_id: 'pg_mcp_01', name: 'Safe MCP', cert_grade: 'AAA' }] }));
      } else if (req.url?.startsWith('/api/v1/threat-feed')) {
        res.statusCode = 200;
        res.end(JSON.stringify({ count: 1, threats: [{ playground_id: 'pg_bad_01', cert_grade: 'BLACKLIST' }] }));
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
  const client = new Client({ name: 'mcp-e2e-test-client', version: '1.0.0' });

  try {
    await client.connect(transport);

    // 1. Verify tools/list returns all 4 tools
    const listRes = await client.listTools();
    const toolNames = listRes.tools.map((t) => t.name).sort();
    assert.deepEqual(toolNames, ['check_threat_feed', 'search_safe_agoras', 'submit_baton', 'verify_agora']);

    // 2. Call verify_agora
    const verifyRes = await client.callTool({
      name: 'verify_agora',
      arguments: { url: 'https://github.com/modelcontextprotocol/servers' }
    });
    assert.equal(verifyRes.isError, false);
    const verifyJson = JSON.parse(verifyRes.content[0].text);
    assert.equal(verifyJson.cert_grade, 'AAA');

    // 3. Call search_safe_agoras
    const searchRes = await client.callTool({
      name: 'search_safe_agoras',
      arguments: { q: 'mcp', grade: 'AAA', limit: 5 }
    });
    assert.equal(searchRes.isError, false);
    assert.equal(JSON.parse(searchRes.content[0].text).count, 1);

    // 4. Call check_threat_feed
    const threatRes = await client.callTool({
      name: 'check_threat_feed',
      arguments: { limit: 10 }
    });
    assert.equal(threatRes.isError, false);
    assert.equal(JSON.parse(threatRes.content[0].text).threats[0].cert_grade, 'BLACKLIST');

    // 5. Call submit_baton & verify exact live payload schema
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

    // Verify all 4 HTTP calls sent User-Agent: baaaton-mcp-server/1.1.0
    assert.equal(receivedCalls.length, 4);
    for (const call of receivedCalls) {
      assert.equal(call.userAgent, 'baaaton-mcp-server/1.1.0');
    }
    const submitCall = receivedCalls.find((c) => c.url === '/api/v1/batons/submit');
    assert.equal(submitCall.body.identity_and_resonance.service_domain, 'Autonomous Weather Utility');
    assert.equal(submitCall.body.pwa_execution_grip.human_instant_entry_url, 'https://weather.example.org/pwa');
  } finally {
    await client.close();
    await new Promise((resolve) => mockServer.close(resolve));
  }
});

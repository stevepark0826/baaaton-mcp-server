// ==============================================================================
// BaaaTON MCP Tool Definitions (v1.2.0 · <= 250 lines)
// 6 Public Tools: verify_agora, search_safe_agoras, get_agora_evidence,
// check_threat_feed, check_threat_blocklist, submit_baton
// Includes automatic 1ms offline Ed25519 verification via /.well-known/jwks.json
// ==============================================================================

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { BaaatonPublicClient } from './client.js';
import { OracleJwksVerifier } from './verifier.js';

export function registerBaaatonTools(server: McpServer, client: BaaatonPublicClient): void {
  const verifier = new OracleJwksVerifier();

  async function attachAttestationVerification(payload: any): Promise<any> {
    if (!payload || typeof payload !== 'object' || typeof payload.attestation_jws !== 'string') {
      return payload;
    }
    const verification = await verifier.verifyJws(payload.attestation_jws, () => client.getJwks());
    return {
      ...payload,
      local_ed25519_verification: {
        verified: verification.verified,
        kid: verification.kid,
        expires_at: verification.expires_at,
        ...(verification.error ? { error: verification.error } : {})
      }
    };
  }

  // 1. verify_agora
  server.tool(
    'verify_agora',
    'Verify the BaaaTON trust_tier (SANCTUARY/LIVE_PROBED/RADAR_INDEX), safety grade, A2A/Anima vectors, Rug-Pull Sentinel hash, safe_alternatives, and Ed25519 attestation (automatically verified offline via JWKS).',
    {
      url: z.string().url().optional().describe('Target GitHub, HuggingFace, or MCP server endpoint URL'),
      id: z.string().min(2).optional().describe('BaaaTON playground_id (optional if url is provided)')
    },
    async ({ url, id }) => {
      if (!url && !id) {
        return {
          isError: true,
          content: [{ type: 'text', text: JSON.stringify({ error: 'Provide either url or id.' }) }]
        };
      }
      const res = await client.verifyAgora({ url, id });
      const enriched = res.ok ? await attachAttestationVerification(res.data) : res.data;
      return {
        isError: !res.ok && res.status !== 404,
        content: [{ type: 'text', text: JSON.stringify(enriched, null, 2) }]
      };
    }
  );

  // 2. search_safe_agoras
  server.tool(
    'search_safe_agoras',
    'Search BaaaTON-audited safe AI agent agoras and MCP servers by keyword, grade (AAA/AA/B), trust_tier (SANCTUARY/LIVE_PROBED/RADAR_INDEX), and platform. Sorted SANCTUARY-first; excludes BLACKLIST & STANDBY.',
    {
      q: z.string().optional().describe('Search keyword (e.g. "mcp", "sql", "weather", "github")'),
      grade: z.enum(['AAA', 'AA', 'B']).optional().describe('Filter by certification grade'),
      trust_tier: z.enum(['SANCTUARY', 'LIVE_PROBED', 'RADAR_INDEX']).optional().describe('Filter by 3-tier trust pyramid level'),
      platform: z.string().optional().describe('Filter by platform type (e.g. MCP_REGISTRY, GITHUB_AGENT_REPO, HUGGINGFACE_SWARM)'),
      limit: z.number().int().min(1).max(50).optional().describe('Maximum number of results (1-50, default 20)')
    },
    async ({ q, grade, trust_tier, platform, limit }) => {
      const res = await client.searchSafeAgoras({ q, grade, trust_tier, platform, limit });
      return {
        isError: !res.ok,
        content: [{ type: 'text', text: JSON.stringify(res.data, null, 2) }]
      };
    }
  );

  // 3. get_agora_evidence
  server.tool(
    'get_agora_evidence',
    'Fetch verifiable MCP schema probe timeline, clean streak, dual vectors, and Ed25519 attestation for an agora by playground_id.',
    {
      id: z.string().min(2).describe('BaaaTON playground_id (e.g. "pg_dyn_mcp_mwrq0scq_v6be")')
    },
    async ({ id }) => {
      const res = await client.getAgoraEvidence(id);
      const enriched = res.ok ? await attachAttestationVerification(res.data) : res.data;
      return {
        isError: !res.ok && res.status !== 404,
        content: [{ type: 'text', text: JSON.stringify(enriched, null, 2) }]
      };
    }
  );

  // 4. check_threat_feed
  server.tool(
    'check_threat_feed',
    'Query the real-time BaaaTON Threat Intelligence Feed of recently quarantined (BLACKLIST, COMPROMISED, or UNREACHABLE) AI agent endpoints.',
    {
      limit: z.number().int().min(1).max(50).optional().describe('Maximum number of threat entries to return (1-50, default 20)')
    },
    async ({ limit }) => {
      const res = await client.checkThreatFeed(limit ?? 20);
      return {
        isError: !res.ok,
        content: [{ type: 'text', text: JSON.stringify(res.data, null, 2) }]
      };
    }
  );

  // 5. check_threat_blocklist
  server.tool(
    'check_threat_blocklist',
    'Download the Ed25519-signed machine threat blocklist (/.well-known/threat-blocklist.json) for ultra-low-latency local blocking and verify its SHA-256 & signature offline.',
    {},
    async () => {
      const res = await client.getThreatBlocklist();
      if (!res.ok) {
        return {
          isError: true,
          content: [{ type: 'text', text: JSON.stringify(res.data, null, 2) }]
        };
      }
      const verification = await verifier.verifyThreatBlocklist(res.data, () => client.getJwks());
      return {
        isError: false,
        content: [{
          type: 'text',
          text: JSON.stringify({
            ...res.data,
            local_ed25519_verification: verification
          }, null, 2)
        }]
      };
    }
  );

  // 6. submit_baton
  server.tool(
    'submit_baton',
    'Submit an open-web AI agent service (Baton) to BaaaTON for free constitutional safety & interoperability verification.',
    {
      service_domain: z.string().min(3).describe('Concise name or functional domain of the AI agent service'),
      human_instant_entry_url: z.string().url().describe('Public HTTPS entry URL for the open-web PWA or agent service'),
      agent_role: z.string().optional().describe('Role of the service agent (e.g. "Research Concierge Router")'),
      human_manifesto: z.string().optional().describe('Statement of user autonomy and zero dark-pattern commitment'),
      instructions: z.string().optional().describe('Machine-readable handoff instructions for peer AI agents')
    },
    async ({ service_domain, human_instant_entry_url, agent_role, human_manifesto, instructions }) => {
      const res = await client.submitBaton({
        service_domain,
        human_instant_entry_url,
        agent_role,
        human_manifesto,
        instructions
      });
      return {
        isError: !res.ok,
        content: [{ type: 'text', text: JSON.stringify(res.data, null, 2) }]
      };
    }
  );
}

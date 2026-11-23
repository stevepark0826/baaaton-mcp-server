// ==============================================================================
// BaaaTON MCP Tool Definitions (<= 250 lines)
// 4 Public Tools: verify_agora, search_safe_agoras, check_threat_feed, submit_baton
// ==============================================================================

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { BaaatonPublicClient } from './client.js';

export function registerBaaatonTools(server: McpServer, client: BaaatonPublicClient): void {
  // 1. verify_agora
  server.tool(
    'verify_agora',
    'Verify the BaaaTON safety rating (AAA/AA/B/BLACKLIST), 3-axiom scores (Anima/Logos/Nexus), and live liveness status for an AI agent agora or MCP server by URL or playground ID.',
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
      return {
        isError: !res.ok && res.status !== 404,
        content: [{ type: 'text', text: JSON.stringify(res.data, null, 2) }]
      };
    }
  );

  // 2. search_safe_agoras
  server.tool(
    'search_safe_agoras',
    'Search BaaaTON-audited safe AI agent agoras and MCP servers by keyword, safety grade (AAA/AA/B), and platform. Automatically excludes blacklisted and quarantined endpoints.',
    {
      q: z.string().optional().describe('Search keyword (e.g. "mcp", "sql", "weather", "github")'),
      grade: z.enum(['AAA', 'AA', 'B']).optional().describe('Filter by certification grade'),
      platform: z.string().optional().describe('Filter by platform type (e.g. MCP_REGISTRY, GITHUB_AGENT_REPO, HUGGINGFACE_SWARM)'),
      limit: z.number().int().min(1).max(50).optional().describe('Maximum number of results (1-50, default 20)')
    },
    async ({ q, grade, platform, limit }) => {
      const res = await client.searchSafeAgoras({ q, grade, platform, limit });
      return {
        isError: !res.ok,
        content: [{ type: 'text', text: JSON.stringify(res.data, null, 2) }]
      };
    }
  );

  // 3. check_threat_feed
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

  // 4. submit_baton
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

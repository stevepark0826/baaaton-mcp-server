#!/usr/bin/env node
// ==============================================================================
// BaaaTON Official MCP Server Entrypoint (StdioServerTransport)
// Thin open-source client calling https://baaaton.com public APIs only
// ==============================================================================

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { BaaatonPublicClient, PACKAGE_VERSION } from './client.js';
import { registerBaaatonTools } from './tools.js';

async function main() {
  const server = new McpServer({
    name: 'baaaton-mcp-server',
    version: PACKAGE_VERSION
  });

  const client = new BaaatonPublicClient();
  registerBaaatonTools(server, client);

  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error('[baaaton-mcp-server] Fatal startup error:', err);
  process.exit(1);
});

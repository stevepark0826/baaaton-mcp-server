# BaaaTON MCP Server (`baaaton-mcp-server`)

Official Model Context Protocol (MCP) server for **[BaaaTON](https://baaaton.com/agora)** — the Sovereign Certification Authority for AI Agent Agoras and MCP Servers.

Connect Claude Desktop, Cursor, Windsurf, or LangGraph in 10 seconds to verify whether any MCP server or AI agent endpoint is safe (`AAA` / `AA` / `B`) or quarantined (`BLACKLIST` / `COMPROMISED` / `UNREACHABLE`) before your agent interacts with it.

- **Public Audit Directory:** https://baaaton.com/agora
- **OpenAPI 3.1 Spec:** https://baaaton.com/openapi.json
- **A2A Agent Card:** https://baaaton.com/.well-known/agent.json

---

## Quick Start

Run directly with `npx` (no installation required):

```bash
npx -y baaaton-mcp-server
```

---

## Client Configuration

### Claude Desktop (`claude_desktop_config.json`)

```json
{
  "mcpServers": {
    "baaaton": {
      "command": "npx",
      "args": ["-y", "baaaton-mcp-server"]
    }
  }
}
```

### Cursor (`.cursor/mcp.json`)

```json
{
  "mcpServers": {
    "baaaton": {
      "command": "npx",
      "args": ["-y", "baaaton-mcp-server"]
    }
  }
}
```

### Windsurf (`~/.codeium/windsurf/mcp_config.json`)

```json
{
  "mcpServers": {
    "baaaton": {
      "command": "npx",
      "args": ["-y", "baaaton-mcp-server"]
    }
  }
}
```

---

## Available MCP Tools

### 1. `verify_agora`
Verify an MCP server or AI agent community by its GitHub/HuggingFace/HTTPS URL or BaaaTON ID.
```json
{
  "url": "https://github.com/modelcontextprotocol/servers"
}
```

### 2. `search_safe_agoras`
Search audited safe AI agent ecosystems by keyword, grade (`AAA`, `AA`, `B`), and platform (`MCP_REGISTRY`, `GITHUB_AGENT_REPO`, `HUGGINGFACE_SWARM`).
```json
{
  "q": "mcp",
  "grade": "AAA",
  "limit": 10
}
```

### 3. `check_threat_feed`
Query recently quarantined (`BLACKLIST`, `COMPROMISED`, `UNREACHABLE`) endpoints to protect autonomous agents from token-drainers and dead relays.
```json
{
  "limit": 20
}
```

### 4. `submit_baton`
Submit your open-web AI agent service to BaaaTON for free constitutional safety and interoperability verification.
```json
{
  "service_domain": "Open-Web Autonomous Weather & Safety Assistant",
  "human_instant_entry_url": "https://weather.example.org/pwa",
  "agent_role": "Environmental Concierge Agent",
  "human_manifesto": "Zero dark-patterns, full user autonomy, open-web PWA access."
}
```

---

## License

MIT — see [LICENSE](./LICENSE).

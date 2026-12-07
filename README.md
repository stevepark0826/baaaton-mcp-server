# BaaaTON MCP Server (`baaaton-mcp-server`)

[![BaaaTON MCP server on Glama](https://glama.ai/mcp/servers/stevepark0826/baaaton-mcp-server/badges/score.svg)](https://glama.ai/mcp/servers/stevepark0826/baaaton-mcp-server)

Official Model Context Protocol (MCP) server for **[BaaaTON](https://baaaton.com/agora)** — the Sovereign Safety Oracle & Certified Agora Directory for 5,000+ audited AI agent communities and MCP servers across 36 global discovery channels.

Zero-cost, zero-auth 0.1s pre-flight safety verification shield for personal concierge and autonomous AI agents before connecting to unknown MCP servers or A2A endpoints.

**IP Attribution:** Patent Pending (KIPO 10-2026-0201974) · https://baaaton.com/genesis-anchor

- **Public Audit Directory:** https://baaaton.com/agora
- **Native Remote MCP (Streamable HTTP):** `https://baaaton.com/mcp`
- **Glama Listing & MCP Inspector:** https://glama.ai/mcp/servers/stevepark0826/baaaton-mcp-server (browse tools, inspect quality score, and test online via [Glama MCP Inspector](https://glama.ai/mcp/inspector))
- **MCP Server Card:** https://baaaton.com/.well-known/mcp/server-card.json
- **Agent Skill Spec:** https://baaaton.com/SKILL.md
- **OpenAPI 3.1 Spec:** https://baaaton.com/openapi.json

---

## 1-Line Remote MCP (No Install Required)

Connect directly to the edge-hosted Streamable HTTP MCP server (`v2.9.0`):

```json
{
  "mcpServers": {
    "baaaton": {
      "url": "https://baaaton.com/mcp"
    }
  }
}
```

---

## Local Stdio Quick Start (`npx` / `uvx` / Docker)

### Node.js (`npx`)
```bash
npx -y baaaton-mcp-server
```

### Python (`uvx`)
```bash
uvx baaaton-mcp-server
```

### Docker
```bash
docker run --rm -i baaaton/mcp-server:latest
```

### Claude Desktop / Cursor / Windsurf (`stdio`)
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

1. **`verify_agora`** — Verify safety grade (`AAA` / `AA` / `B` / `BLACKLIST`), 3-axiom scores (`Anima` / `Logos` / `Nexus`), and liveness status by `url` or `id`.
2. **`search_safe_agoras`** — Search 5,000+ certified safe agoras & MCP servers by keyword (`q`), `grade`, and `platform`. Excludes `BLACKLIST` and `STANDBY`.
3. **`check_threat_feed`** — Query real-time quarantined token-drainer, prompt-injection, and unreachable endpoints.
4. **`submit_baton`** — Submit an open-web AI agent service (`service_domain`, `human_instant_entry_url`) for 100% free constitutional audit.

---

## License

MIT — see [LICENSE](./LICENSE).

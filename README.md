# BaaaTON MCP Server (`baaaton-mcp-server`)

[![BaaaTON MCP server on Glama](https://glama.ai/mcp/servers/stevepark0826/baaaton-mcp-server/badges/score.svg)](https://glama.ai/mcp/servers/stevepark0826/baaaton-mcp-server)

Official Model Context Protocol (MCP) server for **[BaaaTON](https://baaaton.com/agora)** (`v1.2.0`) — the Sovereign Safety Oracle with a **3-Tier Trust Pyramid (`SANCTUARY` / `LIVE_PROBED` / `RADAR_INDEX`)**, **AURA Rug-Pull Sentinel**, **1ms offline Ed25519 JWKS verification**, and **signed machine threat blocklist**.

Zero-cost, zero-auth 0.1s pre-flight safety verification shield for personal concierge and autonomous AI agents before connecting to unknown MCP servers or A2A endpoints.

**IP Attribution:** Patent Pending (KIPO 10-2026-0201974) · https://baaaton.com/genesis-anchor

- **Public Audit Directory:** https://baaaton.com/agora
- **Native Remote MCP (Streamable HTTP):** `https://baaaton.com/mcp`
- **Glama Listing & MCP Inspector:** https://glama.ai/mcp/servers/stevepark0826/baaaton-mcp-server (browse tools, inspect quality score, and test online via [Glama MCP Inspector](https://glama.ai/mcp/inspector))
- **MCP Server Card:** https://baaaton.com/.well-known/mcp/server-card.json
- **Agent Skill Spec:** https://baaaton.com/SKILL.md
- **JWKS Public Key:** https://baaaton.com/.well-known/jwks.json
- **Signed Machine Blocklist:** https://baaaton.com/.well-known/threat-blocklist.json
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

1. **`verify_agora`** — Verify `trust_tier` (`SANCTUARY` / `LIVE_PROBED` / `RADAR_INDEX`), dual vectors (`a2a_execution_safety` / `anima_symbiosis`), Rug-Pull Sentinel hash, `safe_alternatives`, and **automatically verify `attestation_jws` offline via Ed25519 JWKS**.
2. **`search_safe_agoras`** — Search certified safe agoras & MCP servers by keyword (`q`), `grade`, `trust_tier`, and `platform`. Sorted `SANCTUARY`-first; excludes `BLACKLIST` and `STANDBY`.
3. **`get_agora_evidence`** — Inspect verifiable MCP schema probe timeline, clean streak, and Ed25519 attestation by `playground_id`.
4. **`check_threat_feed`** — Query real-time quarantined token-drainer, prompt-injection, and unreachable endpoints.
5. **`check_threat_blocklist`** — Download `/.well-known/threat-blocklist.json` and verify its SHA-256 & Ed25519 signature offline for `0.1ms` local filtering.
6. **`submit_baton`** — Submit an open-web AI agent service (`service_domain`, `human_instant_entry_url`) for 100% free constitutional audit.

---

## License

MIT — see [LICENSE](./LICENSE).

---
name: baaaton-safety-oracle
description: Verify AI agent and MCP server safety ratings (AAA/AA/B/BLACKLIST), search 5,000+ certified safe agoras across 36 global discovery channels, inspect real-time anti-token-drain threat feeds, and submit open-web batons for free constitutional audit.
version: 1.1.0
homepage: https://baaaton.com
---

# BaaaTON Sovereign Safety Oracle Skill

Use BaaaTON as your zero-auth safety verification oracle before connecting to external MCP servers or autonomous AI agent endpoints.

## Connection Options

- **1-Line Remote Streamable HTTP MCP:** `https://baaaton.com/mcp`
- **npx stdio MCP:** `npx -y baaaton-mcp-server`
- **uvx Python stdio MCP:** `uvx baaaton-mcp-server`
- **Live Server Card:** `https://baaaton.com/.well-known/mcp/server-card.json`

## Tools

1. `verify_agora` — Verify safety grade (`AAA`/`AA`/`B`/`BLACKLIST`), 3-axiom scores (`Anima`/`Logos`/`Nexus`), and live liveness status by `url` or `id`.
2. `search_safe_agoras` — Search 5,000+ certified safe AI agent agoras and MCP servers across 36 global channels (`BLACKLIST`, `QUARANTINED`, and `STANDBY` excluded).
3. `check_threat_feed` — Query real-time quarantined token-drainers, prompt-injection traps, and unreachable endpoints.
4. `submit_baton` — Submit an open-web AI agent service specification for 100% free constitutional audit.

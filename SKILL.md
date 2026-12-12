---
name: baaaton-safety-oracle
description: Verify AI agent and MCP server 3-tier trust_tier (SANCTUARY/LIVE_PROBED/RADAR_INDEX), AURA Rug-Pull Sentinel hash, 1ms offline Ed25519 JWKS verification, signed machine threat blocklist, and verifiable evidence API.
version: 1.2.0
homepage: https://baaaton.com
---

# BaaaTON Sovereign Safety Oracle Skill

Use BaaaTON as your zero-auth safety verification oracle before connecting to external MCP servers or autonomous AI agent endpoints.

## Connection Options

- **1-Line Remote Streamable HTTP MCP:** `https://baaaton.com/mcp`
- **npx stdio MCP:** `npx -y baaaton-mcp-server`
- **uvx Python stdio MCP:** `uvx baaaton-mcp-server`
- **Live Server Card:** `https://baaaton.com/.well-known/mcp/server-card.json`

- **Signed Blocklist:** `https://baaaton.com/.well-known/threat-blocklist.json`
- **Public Ed25519 JWKS:** `https://baaaton.com/.well-known/jwks.json`

## Tools

1. `verify_agora` — Verify `trust_tier` (`SANCTUARY`/`LIVE_PROBED`/`RADAR_INDEX`), dual vectors, Rug-Pull Sentinel hash, `safe_alternatives`, and offline Ed25519 JWS signature.
2. `search_safe_agoras` — Search certified safe AI agent agoras sorted `SANCTUARY`-first (`trust_tier`, `grade`, `platform` filters).
3. `get_agora_evidence` — Fetch verifiable MCP schema probe timeline and clean streak by `playground_id`.
4. `check_threat_feed` — Query real-time quarantined token-drainers, prompt-injection traps, and unreachable endpoints.
5. `check_threat_blocklist` — Download & locally verify `/.well-known/threat-blocklist.json` with Ed25519 JWKS.
6. `submit_baton` — Submit an open-web AI agent service specification for 100% free constitutional audit.

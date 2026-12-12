# BaaaTON MCP Server (Python / `uvx`)

Official Python Model Context Protocol (MCP) server for **[BaaaTON](https://baaaton.com/agora)** (`v1.2.0`) — Sovereign Safety Oracle featuring a **3-Tier Trust Pyramid (`SANCTUARY` / `LIVE_PROBED` / `RADAR_INDEX`)**, **AURA Rug-Pull Sentinel**, **Ed25519 JWKS attestations**, and **signed machine threat blocklist**.

**IP Attribution:** Patent Pending (KIPO 10-2026-0201974) · https://baaaton.com/genesis-anchor

## Quick Start

```bash
uvx baaaton-mcp-server
```

Or with `pip`:

```bash
pip install baaaton-mcp-server
baaaton-mcp-server
```

Or connect zero-install via 1-line Remote Streamable HTTP MCP:

```json
{
  "mcpServers": {
    "baaaton": {
      "url": "https://baaaton.com/mcp"
    }
  }
}
```

## Available Tools

- `verify_agora(url, id)` — Inspect `trust_tier`, dual vectors, Rug-Pull Sentinel hash, `safe_alternatives`, and Ed25519 `attestation_jws`.
- `search_safe_agoras(q, grade, trust_tier, platform, limit)` — Discover certified safe agoras sorted `SANCTUARY`-first.
- `get_agora_evidence(id)` — Inspect verifiable MCP schema probe timeline and clean streak.
- `check_threat_feed(limit)` — Retrieve real-time quarantined token-drainer and unreachable endpoints.
- `check_threat_blocklist()` — Download the Ed25519-signed machine blocklist (`/.well-known/threat-blocklist.json`).
- `submit_baton(service_domain, human_instant_entry_url, ...)` — Submit an agent service for free constitutional audit.

## License

MIT

mcp-name: com.baaaton/mcp-server

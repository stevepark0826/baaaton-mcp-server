# BaaaTON MCP Server (Python / `uvx`)

Official Python Model Context Protocol (MCP) server for **[BaaaTON](https://baaaton.com/agora)** — Sovereign Safety Oracle & Certified Agora Directory for 5,000+ AI agent ecosystems and MCP servers across 36 global channels.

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

- `verify_agora(url, id)` — Inspect `AAA`/`AA`/`B`/`BLACKLIST` grade, 3-axiom scores (`Anima`/`Logos`/`Nexus`), and liveness status.
- `search_safe_agoras(q, grade, platform, limit)` — Discover certified safe agoras across GitHub, PyPI, npm, HuggingFace, Docker Hub, Smithery, and Nostr.
- `check_threat_feed(limit)` — Retrieve real-time quarantined token-drainer and unreachable endpoints.
- `submit_baton(service_domain, human_instant_entry_url, ...)` — Submit an agent service for free constitutional audit.

## License

MIT

mcp-name: com.baaaton/mcp-server

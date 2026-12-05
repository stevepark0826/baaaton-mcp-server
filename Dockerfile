# Multi-stage lean Docker image for BaaaTON Official MCP Server
FROM node:22-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json tsconfig.json ./
RUN npm ci

COPY src ./src
RUN npm run build && npm prune --omit=dev

FROM node:22-alpine AS runtime
WORKDIR /app

LABEL org.opencontainers.image.title="BaaaTON Sovereign Safety Oracle MCP Server"
LABEL org.opencontainers.image.description="Official MCP server for verifying AI agent & MCP server safety ratings across 5,000+ certified agoras and 36 global discovery channels."
LABEL org.opencontainers.image.url="https://baaaton.com/agora"
LABEL org.opencontainers.image.source="https://github.com/stevepark0826/baaaton-mcp-server"
LABEL org.opencontainers.image.licenses="MIT"
LABEL io.modelcontextprotocol.server.name="com.baaaton/mcp-server"

ENV NODE_ENV=production
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist

USER node
ENTRYPOINT ["node", "dist/index.js"]

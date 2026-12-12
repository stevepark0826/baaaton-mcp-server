// ==============================================================================
// BaaaTON Thin HTTP Client for MCP Server (<= 250 lines)
// Public API calls only — 15s hard timeout & explicit User-Agent identification
// ==============================================================================

export const PACKAGE_VERSION = '1.2.0';
export const DEFAULT_API_BASE = 'https://baaaton.com';
export const REQUEST_TIMEOUT_MS = 15000;

export interface BaaatonHttpResult {
  ok: boolean;
  status: number;
  data: any;
}

export class BaaatonPublicClient {
  private readonly baseUrl: string;
  private readonly userAgent: string;

  constructor(baseUrl?: string) {
    this.baseUrl = (baseUrl || process.env.BAAATON_API_BASE || DEFAULT_API_BASE).replace(/\/+$/, '');
    this.userAgent = `baaaton-mcp-server/${PACKAGE_VERSION}`;
  }

  private async request(method: 'GET' | 'POST', path: string, body?: unknown): Promise<BaaatonHttpResult> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const headers: Record<string, string> = {
        'User-Agent': this.userAgent,
        'Accept': 'application/json'
      };
      if (body !== undefined) {
        headers['Content-Type'] = 'application/json';
      }

      const res = await fetch(`${this.baseUrl}${path}`, {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
        signal: controller.signal
      });

      const text = await res.text();
      let parsed: any = text;
      try {
        parsed = JSON.parse(text);
      } catch {}

      return { ok: res.ok, status: res.status, data: parsed };
    } catch (err: any) {
      const reason = err?.name === 'AbortError' ? `Request timed out after ${REQUEST_TIMEOUT_MS}ms` : (err?.message || 'Network error');
      return { ok: false, status: 0, data: { error: 'CLIENT_REQUEST_FAILED', message: reason } };
    } finally {
      clearTimeout(timer);
    }
  }

  async verifyAgora(params: { url?: string; id?: string }): Promise<BaaatonHttpResult> {
    const qs = new URLSearchParams();
    if (params.url) qs.set('url', params.url);
    if (params.id) qs.set('id', params.id);
    return this.request('GET', `/api/v1/agoras/verify?${qs.toString()}`);
  }

  async searchSafeAgoras(params: {
    q?: string;
    grade?: 'AAA' | 'AA' | 'B';
    trust_tier?: 'SANCTUARY' | 'LIVE_PROBED' | 'RADAR_INDEX';
    platform?: string;
    limit?: number;
  }): Promise<BaaatonHttpResult> {
    const qs = new URLSearchParams();
    if (params.q) qs.set('q', params.q);
    if (params.grade) qs.set('grade', params.grade);
    if (params.trust_tier) qs.set('trust_tier', params.trust_tier);
    if (params.platform) qs.set('platform', params.platform);
    if (params.limit) qs.set('limit', String(Math.max(1, Math.min(50, params.limit))));
    const qStr = qs.toString();
    return this.request('GET', `/api/v1/agoras/search${qStr ? `?${qStr}` : ''}`);
  }

  async getAgoraEvidence(id: string): Promise<BaaatonHttpResult> {
    return this.request('GET', `/api/v1/agoras/${encodeURIComponent(id.trim())}/evidence`);
  }

  async checkThreatFeed(limit = 20): Promise<BaaatonHttpResult> {
    const clamped = Math.max(1, Math.min(50, limit));
    return this.request('GET', `/api/v1/threat-feed?limit=${clamped}`);
  }

  async getThreatBlocklist(): Promise<BaaatonHttpResult> {
    return this.request('GET', '/.well-known/threat-blocklist.json');
  }

  async getJwks(): Promise<any> {
    const res = await this.request('GET', '/.well-known/jwks.json');
    return res.ok ? res.data : { keys: [] };
  }

  async submitBaton(params: {
    service_domain: string;
    human_instant_entry_url: string;
    agent_role?: string;
    human_manifesto?: string;
    instructions?: string;
  }): Promise<BaaatonHttpResult> {
    const payload = {
      identity_and_resonance: {
        service_domain: params.service_domain,
        agent_role: params.agent_role || 'Autonomous AI Utility Service',
        human_manifesto: params.human_manifesto || 'Open-web transparent AI service respecting human autonomy.'
      },
      pwa_execution_grip: {
        human_instant_entry_url: params.human_instant_entry_url
      },
      agent_handshake: {
        instructions: params.instructions || 'Standardized JSON handoff via BaaaTON open protocol.'
      }
    };
    return this.request('POST', '/api/v1/batons/submit', payload);
  }
}

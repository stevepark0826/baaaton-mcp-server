// ==============================================================================
// BaaaTON Local Offline Ed25519 JWKS Verifier (v1.2.0)
// Zero external crypto dependencies — uses Node.js 18+ built-in node:crypto
// ==============================================================================

import { createHash, createPublicKey, verify } from 'node:crypto';

const JWKS_TTL_MS = 3600_000;

export interface LocalVerificationResult {
  verified: boolean;
  kid?: string;
  expires_at?: string;
  payload?: any;
  error?: string;
}

export class OracleJwksVerifier {
  private cachedKeys: any[] = [];
  private cachedAtMs = 0;

  private base64UrlToBuffer(b64u: string): Buffer {
    const padLen = (4 - (b64u.length % 4)) % 4;
    const b64 = b64u.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat(padLen);
    return Buffer.from(b64, 'base64');
  }

  private async resolveKey(kid: string | undefined, fetchJwks: () => Promise<any>): Promise<any | null> {
    const now = Date.now();
    const isFresh = this.cachedKeys.length > 0 && (now - this.cachedAtMs) < JWKS_TTL_MS;
    if (!isFresh) {
      const res = await fetchJwks();
      this.cachedKeys = Array.isArray(res?.keys) ? res.keys : [];
      this.cachedAtMs = now;
    }

    let match = this.cachedKeys.find((k) => k?.kty === 'OKP' && k?.crv === 'Ed25519' && (!kid || k?.kid === kid));
    if (!match && isFresh) {
      // Force one refresh on unknown kid rotation
      const res = await fetchJwks();
      this.cachedKeys = Array.isArray(res?.keys) ? res.keys : [];
      this.cachedAtMs = Date.now();
      match = this.cachedKeys.find((k) => k?.kty === 'OKP' && k?.crv === 'Ed25519' && (!kid || k?.kid === kid));
    }
    return match || null;
  }

  async verifyJws(jws: string, fetchJwks: () => Promise<any>): Promise<LocalVerificationResult> {
    try {
      const parts = (jws || '').split('.');
      if (parts.length !== 3) {
        return { verified: false, error: 'INVALID_JWS_FORMAT' };
      }

      const [hB64, pB64, sB64] = parts;
      const header = JSON.parse(this.base64UrlToBuffer(hB64).toString('utf8'));
      if (header?.alg !== 'EdDSA') {
        return { verified: false, error: 'UNSUPPORTED_ALG' };
      }

      const jwk = await this.resolveKey(header?.kid, fetchJwks);
      if (!jwk) {
        return { verified: false, error: 'SIGNING_KEY_NOT_FOUND' };
      }

      const pubKey = createPublicKey({ key: jwk, format: 'jwk' });
      const msgBuf = Buffer.from(`${hB64}.${pB64}`, 'utf8');
      const sigBuf = this.base64UrlToBuffer(sB64);
      const ok = verify(null, msgBuf, pubKey, sigBuf);
      if (!ok) {
        return { verified: false, kid: jwk.kid, error: 'INVALID_ED25519_SIGNATURE' };
      }

      const payload = JSON.parse(this.base64UrlToBuffer(pB64).toString('utf8'));
      const nowSec = Math.floor(Date.now() / 1000);
      if (typeof payload?.exp === 'number' && payload.exp < nowSec) {
        return {
          verified: false,
          kid: jwk.kid,
          expires_at: new Date(payload.exp * 1000).toISOString(),
          error: 'ATTESTATION_EXPIRED'
        };
      }

      return {
        verified: true,
        kid: jwk.kid,
        expires_at: typeof payload?.exp === 'number' ? new Date(payload.exp * 1000).toISOString() : undefined,
        payload
      };
    } catch (err: any) {
      return { verified: false, error: err?.message || 'VERIFICATION_FAILED' };
    }
  }

  async verifySanctuaryPassport(passportJwt: string, fetchJwks: () => Promise<any>): Promise<LocalVerificationResult> {
    try {
      const parts = (passportJwt || '').split('.');
      if (parts.length !== 3) {
        return { verified: false, error: 'INVALID_PASSPORT_FORMAT' };
      }
      const header = JSON.parse(this.base64UrlToBuffer(parts[0]).toString('utf8'));
      if (header?.typ !== 'baaaton-passport+jwt') {
        return { verified: false, error: 'INVALID_PASSPORT_TYP' };
      }
      const res = await this.verifyJws(passportJwt, fetchJwks);
      if (!res.verified) return res;
      if (res.payload?.trust_tier !== 'SANCTUARY') {
        return { verified: false, kid: res.kid, error: 'PASSPORT_NOT_SANCTUARY_TIER' };
      }
      return {
        ...res,
        payload: {
          ...res.payload,
          holder_binding: res.payload?.holder_binding || 'HOST_URL_ONLY',
          cnf_jwk: res.payload?.cnf?.jwk || null
        }
      };
    } catch (err: any) {
      return { verified: false, error: err?.message || 'PASSPORT_VERIFICATION_FAILED' };
    }
  }

  async verifyThreatBlocklist(data: any, fetchJwks: () => Promise<any>): Promise<LocalVerificationResult & { digest_match?: boolean }> {
    const entries = Array.isArray(data?.entries) ? data.entries : [];
    const expectedSha = createHash('sha256').update(JSON.stringify(entries)).digest('hex');
    const digestMatch = typeof data?.list_sha256 === 'string' && data.list_sha256 === expectedSha;
    if (!digestMatch) {
      return { verified: false, digest_match: false, error: 'BLOCKLIST_SHA256_MISMATCH' };
    }
    if (typeof data?.blocklist_signature_jws !== 'string') {
      return { verified: false, digest_match: true, error: 'MISSING_BLOCKLIST_SIGNATURE' };
    }
    const sigRes = await this.verifyJws(data.blocklist_signature_jws, fetchJwks);
    if (!sigRes.verified) {
      return { ...sigRes, digest_match: true };
    }
    if (sigRes.payload?.list_sha256 !== expectedSha) {
      return { verified: false, kid: sigRes.kid, digest_match: true, error: 'SIGNED_HASH_MISMATCH' };
    }
    return {
      verified: true,
      kid: sigRes.kid,
      expires_at: sigRes.expires_at,
      digest_match: true
    };
  }
}

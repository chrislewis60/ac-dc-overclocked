import { createHmac, timingSafeEqual } from 'node:crypto';

export interface SignedTokenOptions {
  currentSecret: string;
  previousSecret?: string;
  now?: () => Date;
}

export type TokenPurpose =
  | 'subscriber-confirm'
  | 'unsubscribe'
  | 'order-access'
  | 'ticket-access'
  | 'city-vote-confirm'
  | 'street-team-access';

export interface VerifiedTokenClaims extends Record<string, unknown> {
  purpose: TokenPurpose;
  issuedAt: number;
  expiresAt: number;
}

const TOKEN_VERSION = 'v1';
const tokenPurposes: readonly TokenPurpose[] = [
  'subscriber-confirm',
  'unsubscribe',
  'order-access',
  'ticket-access',
  'city-vote-confirm',
  'street-team-access',
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isTokenPurpose(value: unknown): value is TokenPurpose {
  return typeof value === 'string' && tokenPurposes.includes(value as TokenPurpose);
}

function invalidToken(): never {
  throw new Error('Invalid or expired token');
}

export function createSignedTokenService(options: SignedTokenOptions) {
  if (!options.currentSecret || (options.previousSecret !== undefined && !options.previousSecret)) {
    throw new Error('Token signing secrets must not be empty');
  }

  const now = options.now ?? (() => new Date());
  const secrets = [options.currentSecret, options.previousSecret].filter(
    (secret): secret is string => secret !== undefined,
  );

  function signature(body: string, secret: string): Buffer {
    return createHmac('sha256', secret).update(body).digest();
  }

  return {
    sign(claims: Record<string, unknown>, purpose: TokenPurpose, ttlSeconds: number): string {
      if (!Number.isSafeInteger(ttlSeconds) || ttlSeconds < 1) {
        throw new Error('Token lifetime must be a positive number of seconds');
      }
      const issuedAt = Math.floor(now().getTime() / 1000);
      const payload = Buffer.from(
        JSON.stringify({ ...claims, purpose, issuedAt, expiresAt: issuedAt + ttlSeconds }),
      ).toString('base64url');
      const body = `${TOKEN_VERSION}.${payload}`;
      return `${body}.${signature(body, options.currentSecret).toString('base64url')}`;
    },

    verify(token: string, expectedPurpose: TokenPurpose): VerifiedTokenClaims {
      const [version, payload, encodedSignature, extra] = token.split('.');
      if (version !== TOKEN_VERSION || !payload || !encodedSignature || extra !== undefined) {
        return invalidToken();
      }
      const body = `${version}.${payload}`;
      const providedSignature = Buffer.from(encodedSignature, 'base64url');
      const validSignature = secrets.some((secret) => {
        const expectedSignature = signature(body, secret);
        return (
          providedSignature.length === expectedSignature.length &&
          timingSafeEqual(providedSignature, expectedSignature)
        );
      });
      if (!validSignature) {
        return invalidToken();
      }

      let decoded: unknown;
      try {
        decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
      } catch {
        return invalidToken();
      }
      if (!isRecord(decoded)) {
        return invalidToken();
      }
      const purpose = decoded.purpose;
      const issuedAt = decoded.issuedAt;
      const expiresAt = decoded.expiresAt;
      const currentTime = Math.floor(now().getTime() / 1000);
      if (
        !isTokenPurpose(purpose) ||
        purpose !== expectedPurpose ||
        typeof issuedAt !== 'number' ||
        !Number.isSafeInteger(issuedAt) ||
        typeof expiresAt !== 'number' ||
        !Number.isSafeInteger(expiresAt) ||
        expiresAt <= currentTime ||
        issuedAt > currentTime
      ) {
        return invalidToken();
      }
      return { ...decoded, purpose, issuedAt, expiresAt };
    },
  };
}

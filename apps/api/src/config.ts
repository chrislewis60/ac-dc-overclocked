export type PaymentMode = 'fake' | 'stripe';
export type ChatMode = 'fake' | 'azure';
export type RuntimeEnvironment = 'development' | 'test' | 'production';

export interface AppConfig {
  nodeEnv: RuntimeEnvironment;
  port: number;
  host: string;
  databasePath: string;
  appOrigin: string;
  sessionSecret: string;
  tokenSecret: string;
  payments: PaymentMode;
  chat: ChatMode;
  emailSender: 'file';
  secureCookies: boolean;
  allowInsecureCookies: boolean;
  rateLimitMax: number;
  stripeSecretKey?: string;
  stripeWebhookSecret?: string;
  azureOpenAiEndpoint?: string;
  azureOpenAiDeployment?: string;
  azureOpenAiApiKey?: string;
  sellerName: string;
  sellerAddress: string;
  sellerEmail: string;
  refundTermsVersion: string;
}

const MIN_SECRET_BYTES = 32;

function requiredSecret(environment: NodeJS.ProcessEnv, name: string): string {
  const value = environment[name]?.trim();
  if (!value || Buffer.byteLength(value, 'utf8') < MIN_SECRET_BYTES) {
    throw new Error(`${name} must contain at least ${MIN_SECRET_BYTES} bytes`);
  }
  return value;
}

function enumValue<T extends string>(
  value: string | undefined,
  name: string,
  allowed: readonly T[],
  fallback: T,
): T {
  const candidate = value ?? fallback;
  if (!allowed.includes(candidate as T)) {
    throw new Error(`${name} must be one of: ${allowed.join(', ')}`);
  }
  return candidate as T;
}

export function loadConfig(environment: NodeJS.ProcessEnv = process.env): AppConfig {
  const nodeEnv = enumValue(
    environment.NODE_ENV,
    'NODE_ENV',
    ['development', 'test', 'production'] as const,
    'development',
  );
  const sessionSecret = requiredSecret(environment, 'SESSION_SECRET');
  const tokenSecret = requiredSecret(environment, 'TOKEN_SECRET');
  const payments = enumValue(environment.PAYMENTS, 'PAYMENTS', ['fake', 'stripe'] as const, 'fake');
  const chat = enumValue(environment.CHAT, 'CHAT', ['fake', 'azure'] as const, 'fake');
  const insecureCookieSetting = environment.ALLOW_INSECURE_COOKIES === 'true';

  if (nodeEnv === 'production' && insecureCookieSetting) {
    throw new Error('Insecure cookies are not allowed in production');
  }

  const stripeSecretKey = environment.STRIPE_SECRET_KEY?.trim();
  const stripeWebhookSecret = environment.STRIPE_WEBHOOK_SECRET?.trim();
  if (stripeSecretKey?.startsWith('sk_live_')) {
    throw new Error('Live Stripe keys are not supported');
  }
  if (payments === 'stripe' && (!stripeSecretKey || !stripeWebhookSecret)) {
    throw new Error('Stripe mode requires STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET');
  }

  const azureOpenAiEndpoint = environment.AZURE_OPENAI_ENDPOINT?.trim();
  const azureOpenAiDeployment = environment.AZURE_OPENAI_DEPLOYMENT?.trim();
  const azureOpenAiApiKey = environment.AZURE_OPENAI_API_KEY?.trim();
  if (chat === 'azure' && (!azureOpenAiEndpoint || !azureOpenAiDeployment)) {
    throw new Error('Azure chat mode requires AZURE_OPENAI_ENDPOINT and AZURE_OPENAI_DEPLOYMENT');
  }

  const port = Number(environment.PORT ?? '3000');
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535');
  }
  const rateLimitMax = Number(environment.RATE_LIMIT_MAX ?? '120');
  if (!Number.isInteger(rateLimitMax) || rateLimitMax < 1) {
    throw new Error('RATE_LIMIT_MAX must be a positive integer');
  }
  const appOrigin = environment.APP_ORIGIN?.trim() || 'http://localhost:5173';
  let parsedOrigin: URL;
  try {
    parsedOrigin = new URL(appOrigin);
  } catch {
    throw new Error('APP_ORIGIN must be a valid HTTP or HTTPS origin');
  }
  if (
    !['http:', 'https:'].includes(parsedOrigin.protocol) ||
    parsedOrigin.origin !== appOrigin.replace(/\/$/, '')
  ) {
    throw new Error('APP_ORIGIN must be a valid HTTP or HTTPS origin without a path');
  }

  return {
    nodeEnv,
    port,
    host: environment.HOST?.trim() || '127.0.0.1',
    databasePath: environment.DATABASE_PATH?.trim() || '.data/overclocked.sqlite',
    appOrigin: parsedOrigin.origin,
    sessionSecret,
    tokenSecret,
    payments,
    chat,
    emailSender: 'file',
    secureCookies: nodeEnv === 'production' || !insecureCookieSetting,
    allowInsecureCookies: insecureCookieSetting,
    rateLimitMax,
    ...(stripeSecretKey ? { stripeSecretKey } : {}),
    ...(stripeWebhookSecret ? { stripeWebhookSecret } : {}),
    ...(azureOpenAiEndpoint ? { azureOpenAiEndpoint } : {}),
    ...(azureOpenAiDeployment ? { azureOpenAiDeployment } : {}),
    ...(azureOpenAiApiKey ? { azureOpenAiApiKey } : {}),
    sellerName: environment.SELLER_NAME?.trim() || '',
    sellerAddress: environment.SELLER_ADDRESS?.trim() || '',
    sellerEmail: environment.SELLER_EMAIL?.trim() || '',
    refundTermsVersion: environment.REFUND_TERMS_VERSION?.trim() || '',
  };
}

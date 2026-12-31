import {
  problemDetailsSchema,
  type ProblemDetails,
  siteContentSchema,
  type SiteContent,
  type SubscribeRequest,
} from '@overclocked/shared';
import { z } from 'zod';

const adminSessionSchema = z.object({ email: z.string().email() }).strict();
const adminSummarySchema = z
  .object({
    sales: z
      .object({
        orders: z.number().int(),
        tickets: z.number().int(),
        revenueByCurrency: z.array(
          z.object({
            currency: z.string(),
            revenueMinor: z.number().int(),
            orders: z.number().int(),
          }),
        ),
      })
      .strict(),
    subscribersBySource: z.array(
      z.object({ source: z.string(), count: z.number().int() }).strict(),
    ),
    chatUsage: z
      .object({
        requests: z.number().int(),
        inputTokens: z.number().int(),
        outputTokens: z.number().int(),
      })
      .strict(),
    failedEmails: z.number().int(),
    ordersNeedingAttention: z.number().int(),
  })
  .strict();
const personDeletionSchema = z
  .object({
    deleted: z.boolean(),
    ordersKept: z.array(
      z.object({ id: z.string(), status: z.string(), showSlug: z.string() }).strict(),
    ),
  })
  .strict();

export type AdminSummary = z.infer<typeof adminSummarySchema>;
export type PersonDeletionResult = z.infer<typeof personDeletionSchema>;

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly problem: ProblemDetails,
  ) {
    super(problem.detail);
    this.name = 'ApiError';
  }
}

export async function requestJson<ResponseBody>(
  path: string,
  decode: (value: unknown) => ResponseBody,
  init?: RequestInit,
): Promise<ResponseBody> {
  const response = await fetch(`/api${path}`, {
    ...init,
    credentials: 'same-origin',
  });
  if (!response.ok) {
    let responseBody: unknown;
    try {
      responseBody = await response.json();
    } catch {
      throw new Error(`The server returned HTTP ${response.status}`);
    }
    const parsedProblem = problemDetailsSchema.safeParse(responseBody);
    if (!parsedProblem.success) {
      throw new Error(`The server returned HTTP ${response.status}`);
    }
    throw new ApiError(response.status, parsedProblem.data);
  }
  if (response.status === 204 || response.status === 202) {
    return decode(undefined);
  }
  const responseBody: unknown = await response.json();
  return decode(responseBody);
}

export async function getSiteContent(): Promise<SiteContent> {
  return requestJson('/site', (value) => siteContentSchema.parse(value));
}

export async function subscribeToUpdates(input: SubscribeRequest): Promise<void> {
  await requestJson('/subscribers', () => undefined, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
}

export async function completeSubscriberAction(
  action: 'confirm' | 'unsubscribe',
  token: string,
): Promise<void> {
  await requestJson(`/subscribers/${action}`, () => undefined, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: '{}',
  });
}

export async function getAdminSession(): Promise<{ email: string }> {
  return requestJson('/admin/session', (value) => adminSessionSchema.parse(value));
}

export async function signInAdmin(email: string, password: string): Promise<void> {
  await requestJson('/admin/session', () => undefined, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
}

export async function signOutAdmin(): Promise<void> {
  await requestJson('/admin/session', () => undefined, { method: 'DELETE' });
}

export async function getAdminSummary(): Promise<AdminSummary> {
  return requestJson('/admin/summary', (value) => adminSummarySchema.parse(value));
}

export async function getAdminCollection(collection: string): Promise<unknown[]> {
  return requestJson(`/admin/${encodeURIComponent(collection)}`, (value) =>
    z.array(z.unknown()).parse(value),
  );
}

export async function createAdminCollectionItem(
  collection: string,
  value: unknown,
): Promise<unknown> {
  return requestJson(`/admin/${encodeURIComponent(collection)}`, (response) => response, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(value),
  });
}

export async function updateAdminCollectionItem(
  collection: string,
  id: string,
  value: unknown,
): Promise<unknown> {
  return requestJson(
    `/admin/${encodeURIComponent(collection)}/${encodeURIComponent(id)}`,
    (response) => response,
    {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(value),
    },
  );
}

export async function deleteAdminCollectionItem(collection: string, id: string): Promise<void> {
  await requestJson(
    `/admin/${encodeURIComponent(collection)}/${encodeURIComponent(id)}`,
    () => undefined,
    { method: 'DELETE' },
  );
}

export async function exportAdminSubscribers(): Promise<Blob> {
  const response = await fetch('/api/admin/subscribers/export', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: '{}',
  });
  if (!response.ok) {
    let responseBody: unknown;
    try {
      responseBody = await response.json();
    } catch {
      throw new Error(`The server returned HTTP ${response.status}`);
    }
    const parsedProblem = problemDetailsSchema.safeParse(responseBody);
    if (!parsedProblem.success) {
      throw new Error(`The server returned HTTP ${response.status}`);
    }
    throw new ApiError(response.status, parsedProblem.data);
  }
  return response.blob();
}

export async function deleteAdminPerson(email: string): Promise<PersonDeletionResult> {
  return requestJson('/admin/people/delete', (value) => personDeletionSchema.parse(value), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });
}

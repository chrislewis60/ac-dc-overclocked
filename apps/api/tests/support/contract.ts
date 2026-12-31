import { readFileSync } from 'node:fs';
import { Ajv } from 'ajv';
import { parse } from 'yaml';

type RecordValue = Record<string, unknown>;

function isRecord(value: unknown): value is RecordValue {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

const parsedContract: unknown = parse(
  readFileSync(
    new URL('../../../../specs/001-overclocked-website/contracts/openapi.yaml', import.meta.url),
    'utf8',
  ),
);

if (!isRecord(parsedContract) || !isRecord(parsedContract.paths)) {
  throw new Error('The OpenAPI contract does not contain a valid paths object');
}

function resolveReference(
  reference: string,
  document: RecordValue,
  stack: ReadonlySet<string>,
): unknown {
  if (!reference.startsWith('#/')) {
    throw new Error(`Unsupported OpenAPI reference: ${reference}`);
  }
  if (stack.has(reference)) {
    throw new Error(`Cyclic OpenAPI reference: ${reference}`);
  }

  const pointer = reference
    .slice(2)
    .split('/')
    .map((part) => part.replace(/~1/g, '/').replace(/~0/g, '~'));
  let target: unknown = document;
  for (const part of pointer) {
    if (!isRecord(target) || !(part in target)) {
      throw new Error(`Unresolved OpenAPI reference: ${reference}`);
    }
    target = target[part];
  }
  return resolveReferences(target, document, new Set([...stack, reference]));
}

function resolveReferences(
  value: unknown,
  document: RecordValue,
  stack: ReadonlySet<string> = new Set(),
): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => resolveReferences(item, document, stack));
  }
  if (!isRecord(value)) {
    return value;
  }
  if (typeof value.$ref === 'string') {
    return resolveReference(value.$ref, document, stack);
  }
  return Object.fromEntries(
    Object.entries(value).map(([key, nested]) => [key, resolveReferences(nested, document, stack)]),
  );
}

export function assertContractResponse(
  method: string,
  path: string,
  status: number,
  body: unknown,
): void {
  const document = parsedContract;
  if (!isRecord(document) || !isRecord(document.paths)) {
    throw new Error('The OpenAPI contract is unavailable');
  }
  const pathItem = document.paths[path];
  if (!isRecord(pathItem)) {
    throw new Error(`OpenAPI contract has no path ${path}`);
  }
  const operation = pathItem[method.toLowerCase()];
  if (!isRecord(operation) || !isRecord(operation.responses)) {
    throw new Error(`OpenAPI contract has no ${method.toUpperCase()} ${path} operation`);
  }
  const response = resolveReferences(operation.responses[String(status)], document);
  if (!isRecord(response)) {
    throw new Error(
      `OpenAPI contract has no ${status} response for ${method.toUpperCase()} ${path}`,
    );
  }
  if (!isRecord(response.content)) {
    return;
  }

  const media =
    response.content['application/json'] ?? response.content['application/problem+json'];
  if (!isRecord(media) || !isRecord(media.schema)) {
    return;
  }

  const ajv = new Ajv({ allErrors: true, strict: false });
  const validator = ajv.compile(media.schema);
  if (!validator(body)) {
    throw new Error(`OpenAPI contract mismatch: ${ajv.errorsText(validator.errors)}`);
  }
}

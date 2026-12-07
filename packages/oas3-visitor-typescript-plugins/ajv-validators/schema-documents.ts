import type { AnySchema, AnySchemaObject } from 'ajv';
import uri from 'fast-uri';
import { parse, type ParseError } from 'jsonc-parser';
import { readFile } from 'node:fs/promises';

function checkReference(base: string, target: string): string {
  const hasScheme = /^[a-z][a-z\d+.-]*:/i.test(base);

  if (hasScheme && !/^file:/i.test(base) && /^file:/i.test(target)) {
    throw new Error('A remote schema cannot reference a local file');
  }

  return target;
}

export const schemaUriResolver = {
  ...uri,
  resolve: (base: string, ref: string) => checkReference(base, uri.resolve(base, ref)),
};

export function readSchemaValue(document: unknown, base: URL): AnySchema {
  if (typeof document === 'boolean') {
    return document;
  }

  if (!document || typeof document !== 'object' || Array.isArray(document)) {
    throw new Error('Invalid schema at ' + base.pathname);
  }

  return document;
}

export function schemaWithBase(
  document: AnySchema, base: URL, idKey: string, retrieval = base.href,
): AnySchema {
  if (typeof document === 'boolean') {
    return document;
  }

  if (typeof document.$schema === 'string') {
    checkReference(base.href, document.$schema);
  }

  const id = document[idKey];

  if (typeof id === 'string') {
    const resolved = new URL(id, base);

    return { ...document, [idKey]: checkReference(base.href, resolved.href) };
  }

  return retrieval === base.href ? document : { ...document, [idKey]: base.href };
}

export async function loadGuardSchema(
  reference: string, origin: URL, idKey: string,
): Promise<AnySchemaObject> {
  let url = new URL(checkReference(origin.href, reference));
  let text: string;

  if (url.protocol === 'file:') {
    text = await readFile(url, 'utf8');
  }
  else if (url.protocol === 'http:' || url.protocol === 'https:') {
    const response = await fetch(url);

    if (!response.ok) {
      await response.body?.cancel();
      throw new Error(`Cannot load schema ${url.pathname} (HTTP ${response.status})`);
    }
    url = new URL(response.url);
    text = await response.text();
  }
  else {
    throw new Error('Unsupported schema reference: ' + url.protocol);
  }

  const errors: ParseError[] = [];
  const value: unknown = parse(text, errors, { allowTrailingComma: true });

  if (errors.length) {
    throw new Error('Invalid schema at ' + url.pathname);
  }

  const schema = schemaWithBase(readSchemaValue(value, url), url, idKey, reference);

  // AJV types its external loader as object-only.
  if (typeof schema === 'boolean') {
    return schema ? {} : { not: {} };
  }

  return schema;
}

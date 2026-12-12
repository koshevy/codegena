import { readFile } from 'node:fs/promises';
import { basename, posix, resolve } from 'node:path';

interface SchemaSource {
  bytes: Buffer;
  location: string;
  sourceFileId: string;
}

export function resolveSchemaLocation(input: string): string | URL {
  return /^https?:\/\//i.test(input) ? new URL(input) : resolve(input);
}

export function getSchemaFileName(location: string | URL): string {
  if (typeof location === 'string') {
    return basename(location);
  }

  const name = posix.basename(location.pathname) || 'schema.json';

  let decoded: string;

  try {
    decoded = decodeURIComponent(name);
  }
  catch {
    // URLs may contain literal percent signs outside an escape sequence.
    return name;
  }

  const hasSeparatorOrControlCharacter = /[/\\\p{Cc}]/u.test(decoded);

  return hasSeparatorOrControlCharacter ? name : decoded;
}

export async function readSchemaSource(location: string | URL): Promise<SchemaSource> {
  if (typeof location === 'string') {
    return { bytes: await readFile(location), sourceFileId: location, location };
  }

  const response = await fetch(location);
  const url = new URL(response.url);

  if (!response.ok) {
    await response.body?.cancel();
    throw new Error(
      `Cannot load schema from ${url.origin}${url.pathname} (HTTP ${response.status})`,
    );
  }

  return {
    bytes: Buffer.from(await response.arrayBuffer()),
    sourceFileId: getSchemaFileName(url),
    location: url.origin + url.pathname,
  };
}

import { readFile } from 'node:fs/promises';
import { basename, posix, resolve } from 'node:path';

interface SchemaSource {
  bytes: Buffer;
  location: string;
  sourceFileId: string;
}

/**
 * The schema is read from stdin.
 */
export interface StdinSchemaLocation {
  kind: 'stdin';
}

export type SchemaLocation = string | URL | StdinSchemaLocation;

export const stdinSchemaLocation: StdinSchemaLocation = { kind: 'stdin' };

/**
 * The name a schema from stdin gets in warnings and type names.
 */
export const stdinSchemaFileName = 'schema.json';

/**
 * The name a YAML schema from stdin gets in warnings and type names.
 */
export const stdinYamlSchemaFileName = 'schema.yaml';

/**
 * The content of stdin decides the format because it has no file name:
 * JSON and JSONC start with `{`, `[` or a comment, anything else is read as YAML.
 */
export function getStdinSchemaFileName(bytes: Buffer): string {
  const text = bytes.toString('utf8').replace(/^\u{FEFF}/u, '').trimStart();

  return /^[[{/]/.test(text) ? stdinSchemaFileName : stdinYamlSchemaFileName;
}

/**
 * A missing schema argument or `-` means stdin.
 * Yargs reads a bare `-` as an empty string or `true`, so those count too.
 */
export function resolveSchemaLocation(input?: string): SchemaLocation {
  if (typeof input !== 'string' || input === '' || input === '-') {
    return stdinSchemaLocation;
  }

  return /^https?:\/\//i.test(input) ? new URL(input) : resolve(input);
}

export function isStdinSchemaLocation(
  location: SchemaLocation,
): location is StdinSchemaLocation {
  return location === stdinSchemaLocation;
}

export function getSchemaFileName(location: SchemaLocation): string {
  if (isStdinSchemaLocation(location)) {
    return stdinSchemaFileName;
  }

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

export class MissingSchemaError extends Error {
  constructor() {
    super('No schema given. Pass a file path or URL, or pipe the schema to stdin.');

    this.name = 'MissingSchemaError';
  }
}

async function readStdin(): Promise<Buffer> {
  if (process.stdin.isTTY) {
    throw new MissingSchemaError();
  }

  const chunks: Buffer[] = [];

  for await (const chunk of process.stdin) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
  }

  const bytes = Buffer.concat(chunks);

  if (bytes.length === 0) {
    throw new MissingSchemaError();
  }

  return bytes;
}

export async function readSchemaSource(location: SchemaLocation): Promise<SchemaSource> {
  if (isStdinSchemaLocation(location)) {
    const bytes = await readStdin();
    const fileName = getStdinSchemaFileName(bytes);

    return { bytes, location: resolve(fileName), sourceFileId: fileName };
  }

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

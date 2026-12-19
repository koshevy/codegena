import { type GraphPayload, graphPayloadSchema } from '@codegena/graph-core';
import { convertSourceToGraph } from '@codegena/graph-core/conversion';
import { isYamlSourceFile } from '@codegena/oas3-core/transitive-parser';
import { TypescriptParserVisitor } from '@codegena/oas3-typescript';
import { createHash, randomUUID } from 'node:crypto';
import { lstat, mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';

import { formatPlaygroundSource } from './format-playground-source';
import { loadVisitorPlugins } from '../load-visitor-plugins';
import { readSchemaSource, type SchemaLocation } from '../read-schema-source';

function checksum(value: string): string {
  return createHash('sha256').update(value).digest('hex');
}

async function privateCacheDirectory(): Promise<string | undefined> {
  const uid = process.getuid?.();
  const directory = join(tmpdir(), `oas3ts-graph-${uid ?? 'user'}`);
  let info;

  try {
    await mkdir(directory, { recursive: true, mode: 0o700 });
    info = await lstat(directory);
  }
  catch {
    return undefined;
  }

  if (!info.isDirectory()) {
    return undefined;
  }

  if (uid !== undefined && (info.uid !== uid || (info.mode & 0o077) !== 0)) {
    return undefined;
  }

  return directory;
}

function isGraphPayload(data: unknown): data is GraphPayload {
  return graphPayloadSchema.safeParse(data).success;
}

async function readCachedGraph(file: string): Promise<GraphPayload | undefined> {
  let data: unknown;

  try {
    data = JSON.parse(await readFile(file, 'utf8'));
  }
  catch {
    return undefined;
  }

  return isGraphPayload(data) ? data : undefined;
}

async function cacheGraph(file: string, graph: GraphPayload): Promise<void> {
  const pending = `${file}.${randomUUID()}.tmp`;
  const json = JSON.stringify(graph);

  try {
    await writeFile(pending, json, { flag: 'wx', mode: 0o600 });
    await rename(pending, file);
  }
  catch {
    try {
      await rm(pending, { force: true });
    }
    catch {
      // A read-only cache still permits graph export.
    }
  }
}

/**
 * Reuse the converted graph across CLI invocations. Identical bytes with a different
 * filename can produce a different root declaration for an untitled schema.
 */
export async function loadGraph(
  location: SchemaLocation, version: string,
  shouldFormatSource: boolean,
  plugins?: string,
  mode: 'singleFile' | 'separateFiles' = 'separateFiles',
): Promise<{ graph: GraphPayload; sourceFileId: string; sourceText: string }> {
  const {
    bytes, sourceFileId: sourceId, location: sourceLocation,
  } = await readSchemaSource(location);

  const sourceFileId = typeof location === 'string' ? basename(location) : sourceId;

  const originalText = bytes.toString('utf8');
  const isYaml = isYamlSourceFile(sourceFileId);
  const shouldFormatJsonc = shouldFormatSource && !isYaml;

  const sourceText = shouldFormatJsonc
    ? formatPlaygroundSource(originalText)
    : originalText;

  const visitors = await loadVisitorPlugins(
    plugins,
    sourceLocation,
  );

  const directory = visitors.length
    ? undefined
    : await privateCacheDirectory();

  const namespace = checksum(JSON.stringify({
    mode,
    version,
    sourceFileId,
    ...(isYaml && { yamlSourceLocationVersion: 2 }),
  }));

  const file = directory && join(
    directory,
    `${checksum(sourceText)}-${namespace}.cache`,
  );

  if (file) {
    const cached = await readCachedGraph(file);

    if (cached) {
      return { graph: cached, sourceFileId, sourceText };
    }
  }

  const graph = await convertSourceToGraph(
    { mode, sourceFileId, sourceText },
    [
      new TypescriptParserVisitor(),
      ...visitors,
    ],
  );

  if (file) {
    await cacheGraph(file, graph);
  }

  return { graph, sourceFileId, sourceText };
}

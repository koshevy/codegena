import { convertSourceToGraph } from '@codegena/graph-core/conversion';
import { TypescriptParserVisitor } from '@codegena/oas3-visitor-typescript';
import { createHash, randomUUID } from 'node:crypto';
import { lstat, mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import * as z from 'zod/mini';

import { toAnalysisGraph } from './analysis-graph';
import { analysisGraphSchema } from './analysis-graph-schema';
import { hasPlaygroundGraph, writePlaygroundGraph } from '../playground';

const digestSchema = z.string().check(z.regex(/^[a-f0-9]{64}$/));
const cachedGraphSchema = z.extend(analysisGraphSchema, {
  playgroundDigest: z.optional(digestSchema),
});

type CachedGraph = z.infer<typeof cachedGraphSchema>;

function checksum(value: Buffer | string): string {
  return createHash('sha256').update(value).digest('hex');
}

async function privateCacheDirectory(): Promise<string | undefined> {
  const uid = process.getuid?.();
  const directory = join(tmpdir(), `oas3ts-analysis-${uid ?? 'user'}`);
  let info;

  try {
    await mkdir(directory, { recursive: true, mode: 0o700 });
    info = await lstat(directory);
  }
  catch {
    return undefined;
  }

  if (!info.isDirectory()) return undefined;

  if (uid !== undefined && (info.uid !== uid || (info.mode & 0o077) !== 0)) {
    return undefined;
  }

  return directory;
}

async function readCachedGraph(file: string): Promise<CachedGraph | undefined> {
  let data: unknown;

  try {
    data = JSON.parse(await readFile(file, 'utf8'));
  }
  catch {
    return undefined;
  }

  const parsed = cachedGraphSchema.safeParse(data);

  if (!parsed.success) return undefined;

  const graph = parsed.data;
  const diagnosticCount = graph.diagnostics.length;
  const validIds = graph.declarations.every(({ diagnosticIds }) => (
    diagnosticIds.every((id) => id < diagnosticCount)
  ));

  return validIds ? graph : undefined;
}

async function cacheGraph(file: string, graph: CachedGraph): Promise<void> {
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
      // An unwritable cache must not prevent the CLI from returning its report.
    }
  }
}

/**
 * Reuse the analysis graph across CLI invocations. Identical bytes with a different
 * filename can produce a different root declaration for an untitled schema.
 */
export async function loadAnalysisGraph(
  schemaPath: string,
  version: string,
  shouldClearCache: boolean,
  playgroundRoot?: string,
): Promise<CachedGraph> {
  const bytes = await readFile(schemaPath);
  const sourceFileId = basename(schemaPath);
  const directory = await privateCacheDirectory();
  const namespace = checksum(JSON.stringify([version, sourceFileId]));
  const file = directory && join(directory, `${checksum(bytes)}-${namespace}.cache`);

  if (file && shouldClearCache) {
    try {
      await rm(file, { force: true });
    }
    catch (error) {
      process.stderr.write(`Could not clear the cached graph: ${String(error)}\n`);
    }
  }
  else if (file) {
    const cached = await readCachedGraph(file);

    if (cached && (!playgroundRoot
      || await hasPlaygroundGraph(playgroundRoot, cached.playgroundDigest))) {
      return cached;
    }
  }

  const sourceText = bytes.toString('utf8');
  const payload = await convertSourceToGraph({
    sourceFileId,
    sourceText,
    includeRedundantReferences: true,
  }, [new TypescriptParserVisitor()]);
  const graph: CachedGraph = toAnalysisGraph(payload);

  if (playgroundRoot) {
    graph.playgroundDigest = await writePlaygroundGraph(
      playgroundRoot, payload, sourceText,
    );
  }

  if (file) await cacheGraph(file, graph);

  return graph;
}

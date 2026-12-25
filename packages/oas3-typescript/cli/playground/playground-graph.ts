import { mapGraphPayloadToWorkerPayload, type GraphPayload } from '@codegena/graph-core';
import { createHash, randomUUID } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { lstat, mkdir, rename, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

async function hasDigest(path: string, digest: string): Promise<boolean> {
  const file = await lstat(path);

  if (!file.isFile() || !file.size) {
    return false;
  }

  const hash = createHash('sha256');

  for await (const chunk of createReadStream(path)) {
    hash.update(chunk);
  }

  return hash.digest().equals(Buffer.from(digest, 'hex'));
}

/**
 * Reuse a saved browser graph only while its bytes match the cached checksum.
 */
async function hasPlaygroundGraph(
  root: string, digest: string,
): Promise<boolean> {
  try {
    return await hasDigest(join(root, 'tmp', `${digest}.json`), digest);
  }
  catch {
    return false;
  }
}

async function storeGraph(
  directory: string, json: string, digest: string,
): Promise<void> {
  await mkdir(directory, { recursive: true, mode: 0o700 });

  const info = await lstat(directory);

  if (!info.isDirectory()) {
    throw new Error(`Expected a directory for Playground graphs at ${directory}`);
  }

  const pending = join(directory, `.${randomUUID()}.tmp`);

  try {
    await writeFile(pending, json, { flag: 'wx', mode: 0o600 });
    await rename(pending, join(directory, `${digest}.json`));
  }
  finally {
    await rm(pending, { force: true });
  }
}

/**
 * Publish the worker-compatible graph and its source together under their SHA-256.
 * Concurrent servers can only see complete files.
 */
export async function writePlaygroundGraph(
  root: string,
  payload: GraphPayload,
  sourceFileId: string,
  sourceSchemaText: string,
): Promise<string> {
  const graph = mapGraphPayloadToWorkerPayload(payload);
  const json = JSON.stringify({ graph, sourceFileId, sourceSchemaText });
  const digest = createHash('sha256').update(json).digest('hex');
  const directory = join(root, 'tmp');

  if (await hasPlaygroundGraph(root, digest)) {
    return digest;
  }

  try {
    await storeGraph(directory, json, digest);
  }
  catch (error) {
    if (error instanceof Error && 'code' in error
      && ['EACCES', 'EPERM', 'EROFS'].includes(String(error.code))) {
      throw new Error(
        `Cannot write to ${directory}. Use a writable local installation of the CLI.`,
        { cause: error },
      );
    }

    throw error;
  }

  return digest;
}

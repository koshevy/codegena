import type { GraphPayloadGroupNode, GraphPayloadNode } from '@codegena/graph-core';
import { getRootRelativeFileReference } from '@codegena/playground-ui/graph-utils';
import { extname, join } from 'pathe';

import type { FileReferenceResolutionOptions } from './file-reference-resolution-context';

function isGeneratedFile(node: GraphPayloadNode): node is GraphPayloadGroupNode {
  return node.data.kind === 'group';
}

export function findLocalFileReference(
  nodes: GraphPayloadNode[],
  fromFileId: string,
  moduleSpecifier: string,
  {
    directoryEntryName,
    extensionAliases,
    extensions,
  }: FileReferenceResolutionOptions,
): GraphPayloadGroupNode | undefined {
  const origin = nodes.find(({ id }) => id === fromFileId);

  if (origin?.data.kind !== 'group') {
    return;
  }

  const path = getRootRelativeFileReference(origin.data.fileName, moduleSpecifier);

  if (path === undefined) {
    return;
  }

  const extension = extname(path);
  const aliases = extensionAliases.get(extension) ?? [];
  const extensionlessPath = path.slice(0, path.length - extension.length);

  const candidatePaths = [
    path,
    ...aliases.map((suffix) => `${extensionlessPath}${suffix}`),
    ...[path, join(path, directoryEntryName)].flatMap((basePath) => (
      extensions.map((suffix) => `${basePath}${suffix}`)
    )),
  ];

  const candidates = new Set(candidatePaths);
  const matches = new Map<string, GraphPayloadGroupNode>();

  nodes.forEach((node) => {
    if (!isGeneratedFile(node)) {
      return;
    }

    const { fileName } = node.data;
    const isFirstMatch = candidates.has(fileName) && !matches.has(fileName);

    if (isFirstMatch) {
      matches.set(fileName, node);
    }
  });

  const matchedPath = candidatePaths.find((candidate) => matches.has(candidate));

  return matchedPath ? matches.get(matchedPath) : undefined;
}

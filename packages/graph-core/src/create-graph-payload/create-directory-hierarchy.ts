import type { GraphPayloadEdge } from '../graph-payload-edge';
import type {
  GraphPayloadDirectoryNode,
  GraphPayloadGroupNode,
} from '../graph-payload-node';

interface DirectoryHierarchy {
  directories: GraphPayloadDirectoryNode[];
  edges: GraphPayloadEdge[];
  groups: GraphPayloadGroupNode[];
}

function getParentDirectoryPath(path: string): string {
  const separatorIndex = path.lastIndexOf('/');

  return separatorIndex === -1 ? '.' : path.slice(0, separatorIndex);
}

function createPlacementEdge(source: string, target: string): GraphPayloadEdge {
  return {
    data: { relation: 'placement' },
    id: `${source}->${target}`,
    label: 'placement',
    source,
    target,
  };
}

/** Adds one directory per generated path segment, with a virtual output root. */
export function createDirectoryHierarchy(
  groups: GraphPayloadGroupNode[],
  reserveId: (baseId: string) => string,
): DirectoryHierarchy {
  const directoryPaths = [...new Set(groups.flatMap(({ data }) => {
    const segments = data.fileName.split('/').slice(0, -1);

    return segments.map((_, index) => segments.slice(0, index + 1).join('/'));
  }))];

  if (directoryPaths.length === 0) {
    return { directories: [], edges: [], groups };
  }

  const rootId = reserveId('.');
  const idsByPath = new Map(directoryPaths.map((path) => [path, reserveId(path)]));

  function getParentId(path: string): string {
    return idsByPath.get(getParentDirectoryPath(path)) ?? rootId;
  }

  const root: GraphPayloadDirectoryNode = {
    data: { kind: 'directory', label: './', relativeDirectoryPath: '.' },
    id: rootId,
    type: 'directory',
  };

  const directories = [...idsByPath].map(([path, id]): GraphPayloadDirectoryNode => ({
    data: {
      kind: 'directory',
      label: path.split('/').at(-1) ?? path,
      relativeDirectoryPath: `./${path}`,
    },
    id,
    parentId: getParentId(path),
    type: 'directory',
  }));

  const placedGroups = groups.map((group): GraphPayloadGroupNode => ({
    ...group,
    parentId: getParentId(group.data.fileName),
  }));

  const edges = [
    ...directories.map(({ id, parentId }) => createPlacementEdge(
      parentId ?? rootId,
      id,
    )),
    ...placedGroups.map(({ id, parentId }) => createPlacementEdge(
      parentId ?? rootId,
      id,
    )),
  ];

  return { directories: [root, ...directories], edges, groups: placedGroups };
}

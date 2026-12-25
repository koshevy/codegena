import type {
  UltimateParserVisitorResult,
  UltimateParserVisitorResultGroup,
} from '@codegena/oas3-core/ultimate-parser';

import type { GraphPayloadEdge } from '../graph-payload-edge';
import type { GraphPayloadLog } from '../graph-payload-log';
import type { GraphPayloadItemNode, GraphPayloadNode } from '../graph-payload-node';
import { createGraphPayloadIds } from './create-graph-payload-ids';
import { isGraphPayloadLogWithinSource } from './is-graph-payload-log-within-source';
import type {
  GraphPayloadLogEntry,
} from './map-collected-log-to-graph-payload-log-entry';
import { mapResultItemToGraphNode } from './map-result-item-to-graph-node';

export interface CollectedGraphPayloadGroups<TAstObject extends object> {
  reserveId: (baseId: string) => string;
  groupIdsByItemId: Map<string, string>;
  idsByItem: Map<UltimateParserVisitorResult<TAstObject>, string>;
  importEdges: GraphPayloadEdge[];
  itemCountsByGroupId: Map<string, number>;
  logs: GraphPayloadLog[];
  nodes: GraphPayloadNode<TAstObject>[];
}

/**
 * Traverse related output groups once and collect file and declaration nodes.
 */
export async function collectGraphPayloadGroups<
  TAstObject extends object,
  TSourceFileObject extends object,
>(
  input: UltimateParserVisitorResultGroup<TSourceFileObject, TAstObject>[],
  getLogEntries: () => GraphPayloadLogEntry[],
  groupLanguages?: ReadonlyMap<UltimateParserVisitorResultGroup, string>,
): Promise<CollectedGraphPayloadGroups<TAstObject>> {
  type ResultGroup = UltimateParserVisitorResultGroup<
    TSourceFileObject,
    TAstObject
  >;

  const pendingGroups = input.map((group) => ({
    group, language: groupLanguages?.get(group),
  }));
  const visitedGroups = new Set<ResultGroup>();

  const { createItemId, getGroupId, reserveId } = createGraphPayloadIds<
    TAstObject,
    TSourceFileObject
  >();

  const idsByItem = new Map<UltimateParserVisitorResult<TAstObject>, string>();
  const groupIdsByItemId = new Map<string, string>();
  const itemCountsByGroupId = new Map<string, number>();
  const nodes: GraphPayloadNode<TAstObject>[] = [];

  const sourcesByItemNode = new Map<
    GraphPayloadItemNode<TAstObject>,
    UltimateParserVisitorResult<TAstObject>['transitiveNode']['source']
  >();

  const importEdges = new Map<string, GraphPayloadEdge>();
  let nextGroupIndex = 0;

  while (nextGroupIndex < pendingGroups.length) {
    const { group, language } = pendingGroups[nextGroupIndex];

    nextGroupIndex += 1;

    if (visitedGroups.has(group)) {
      continue;
    }

    visitedGroups.add(group);

    const programmingLanguage = group.groupedItems[0]?.programmingLanguage
      ?? language ?? 'unknown';

    const groupId = getGroupId(group);
    const groupText = await group.toString();

    const itemEntries = group.groupedItems.map((item, index) => ({
      id: createItemId(groupId, item.identifierName, index),
      item,
    }));

    itemCountsByGroupId.set(groupId, itemEntries.length);
    nodes.push({
      data: {
        fileName: group.fileName,
        kind: 'group',
        label: group.fileName,
        programmingLanguage,
        text: groupText,
      },
      id: groupId,
      type: 'default',
    });

    const itemNodes = await Promise.all(itemEntries.map(({ id, item }) => (
      mapResultItemToGraphNode({
        groupId,
        groupText,
        id,
        item,
      })
    )));

    nodes.push(...itemNodes);

    itemEntries.forEach(({ id, item }, index) => {
      idsByItem.set(item, id);
      groupIdsByItemId.set(id, groupId);
      sourcesByItemNode.set(itemNodes[index], item.transitiveNode.source);
    });

    const relatedGroups = (group.relatedGroups ?? []).filter((relatedGroup) => (
      relatedGroup !== group
    ));

    for (const relatedGroup of relatedGroups) {
      const target = getGroupId(relatedGroup);
      const id = `${groupId}->${target}`;

      if (!importEdges.has(id)) {
        importEdges.set(id, {
          data: { relation: 'import' },
          id,
          label: 'import',
          source: groupId,
          target,
        });
      }
    }

    pendingGroups.push(...relatedGroups.map((related) => ({
      group: related, language: groupLanguages?.get(related) ?? programmingLanguage,
    })));
  }

  const logEntries = getLogEntries();

  if (logEntries.length > 0) {
    sourcesByItemNode.forEach((source, { data }) => {
      data.logs = logEntries
        .filter((entry) => isGraphPayloadLogWithinSource(entry, source))
        .map(({ log }) => log);
    });
  }

  return {
    groupIdsByItemId,
    idsByItem,
    importEdges: [...importEdges.values()],
    reserveId,
    itemCountsByGroupId,
    logs: logEntries.map(({ log }) => log),
    nodes,
  };
}

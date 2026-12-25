import { isYamlSourceFile } from '@codegena/oas3-core/transitive-parser';
import type { UltimateParserVisitorResult } from '@codegena/oas3-core/ultimate-parser';

import type { GraphPayloadItemNode } from '../graph-payload-node';
import { createGraphPayloadSourceLocation } from './create-graph-payload-source-location';
import { getGeneratedCodeLocation } from './get-generated-code-location';

interface MapResultItemToGraphNodeProps<TAstObject extends object> {
  groupId: string;
  groupText: string;
  id: string;
  item: UltimateParserVisitorResult<TAstObject>;
}

export async function mapResultItemToGraphNode<TAstObject extends object>({
  groupId,
  groupText,
  id,
  item,
}: MapResultItemToGraphNodeProps<TAstObject>): Promise<GraphPayloadItemNode<TAstObject>> {
  const text = await item.toString();

  const generatedCodeLocation = getGeneratedCodeLocation(
    groupText,
    item.keySnippet,
  );

  const source = item.transitiveNode.declarationSource ?? item.transitiveNode.source;
  const { parent } = source.node;
  const isYamlProperty = parent?.type === 'property'
    && isYamlSourceFile(source.sourceFileId);

  return {
    data: {
      ast: item.ast,
      ...generatedCodeLocation,
      declarationType: item.declarationType ?? 'Alias',
      identifierName: item.identifierName,
      kind: 'item',
      label: item.identifierName ?? item.relativeFilePath,
      logs: [],
      programmingLanguage: item.programmingLanguage,
      programmingLanguageVersion: item.programmingLanguageVersion,
      relativeFilePath: item.relativeFilePath,
      sourceLocation: createGraphPayloadSourceLocation(
        source,
        isYamlProperty ? parent.offset : undefined,
      ),
      text,
    },
    extent: 'parent',
    id,
    parentId: groupId,
  };
}

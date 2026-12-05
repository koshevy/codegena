import { createGraphPayload, type GraphPayload } from '@codegena/graph-core';
import { CollectingLogger } from '@codegena/oas3-core/logger';
import {
  jsonSchemaToTypescript,
  type JsonSchemaToTypescriptProps,
} from '@codegena/oas3-visitor-typescript';

export interface ConvertSourceToGraphProps {
  /**
   * Keep declaration references even when a file import connects the same two
   * single-declaration files. CLI inspection needs both relationships.
   */
  includeRedundantReferences?: boolean;
  mode?: JsonSchemaToTypescriptProps['mode'];
  sourceFileId: string;
  sourceText: string;
}

/**
 * Convert source text with the current visitor and preserve its diagnostics.
 */
export async function convertSourceToGraph({
  includeRedundantReferences,
  mode = 'separateFiles',
  sourceFileId,
  sourceText,
}: ConvertSourceToGraphProps): Promise<GraphPayload> {
  const logCollector = new CollectingLogger({
    sourceFileId,
    sourceText,
  });

  const groups = await jsonSchemaToTypescript({
    jsoncTextData: sourceText,
    logger: logCollector.logger,
    mode,
    srcFileId: sourceFileId,
  });

  return createGraphPayload(groups, logCollector.getLogs(), {
    includeRedundantReferences,
  });
}

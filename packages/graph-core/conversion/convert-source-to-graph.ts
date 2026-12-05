import { createGraphPayload, type GraphPayload } from '@codegena/graph-core';
import { CollectingLogger } from '@codegena/oas3-core/logger';
import { extractTransitiveNodesFromSchema } from '@codegena/oas3-core/transitive-parser';
import {
  UltimateParser,
  type UltimateParserVisitor,
  type UltimateParserVisitorResultGroup,
} from '@codegena/oas3-core/ultimate-parser';

export interface ConvertSourceToGraphProps {
  /**
   * Keep declaration references even when a file import connects the same two
   * single-declaration files. CLI inspection needs both relationships.
   */
  includeRedundantReferences?: boolean;
  mode?: 'singleFile' | 'separateFiles';
  sourceFileId: string;
  sourceText: string;
}

/**
 * Parse the source once and combine the visitors’ declarations in one graph.
 */
export async function convertSourceToGraph<TAst extends object, TFile extends object>(
  {
    includeRedundantReferences,
    mode = 'separateFiles',
    sourceFileId,
    sourceText,
  }: ConvertSourceToGraphProps,
  visitors: UltimateParserVisitor<TAst, TFile>[],
): Promise<GraphPayload<TAst>> {
  const logCollector = new CollectingLogger({
    sourceFileId,
    sourceText,
  });

  const parser = new UltimateParser(visitors, logCollector.logger);
  const nodes = extractTransitiveNodesFromSchema({
    jsoncTextData: sourceText,
    logger: logCollector.logger,
    srcFileId: sourceFileId,
  });
  const groupLanguages = new Map<
    UltimateParserVisitorResultGroup<TFile, TAst>, string
  >();

  for (const visitor of visitors) {
    const groups = mode === 'singleFile'
      ? [parser.renderAllTransitiveNodesInSingleFile(visitor, nodes)]
      : await parser.renderAllTransitiveNodesGrouped(visitor, nodes);
    const { programmingLanguage } = visitor.getProgrammingLanguageInfo();

    groups.forEach((group) => groupLanguages.set(group, programmingLanguage));
  }

  return createGraphPayload([...groupLanguages.keys()], logCollector.getLogs(), {
    groupLanguages,
    includeRedundantReferences,
  });
}

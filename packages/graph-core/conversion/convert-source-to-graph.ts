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
   * single-declaration files.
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

  type ResultGroup = UltimateParserVisitorResultGroup<TFile, TAst>;

  const groupLanguages = new Map<ResultGroup, string>();

  async function renderVisitorGroups(
    previousGroups: Promise<ResultGroup[] | undefined>,
    visitor: UltimateParserVisitor<TAst, TFile>,
  ): Promise<ResultGroup[]> {
    const primaryGroups = await previousGroups;

    const setPrimaryGroups = 'setPrimaryGroups' in visitor
      ? visitor.setPrimaryGroups
      : undefined;

    if (typeof setPrimaryGroups === 'function') {
      setPrimaryGroups.call(visitor, primaryGroups ?? []);
    }

    const groups = mode === 'singleFile'
      ? [parser.renderAllTransitiveNodesInSingleFile(visitor, nodes)]
      : await parser.renderAllTransitiveNodesGrouped(visitor, nodes);

    const { programmingLanguage } = visitor.getProgrammingLanguageInfo();

    groups.forEach((group) => groupLanguages.set(group, programmingLanguage));

    return primaryGroups ?? groups;
  }

  await visitors.reduce(
    (previousGroups, visitor) => renderVisitorGroups(previousGroups, visitor),
    Promise.resolve<ResultGroup[] | undefined>(undefined),
  );

  return createGraphPayload([...groupLanguages.keys()], () => logCollector.getLogs(), {
    groupLanguages,
    includeRedundantReferences,
  });
}

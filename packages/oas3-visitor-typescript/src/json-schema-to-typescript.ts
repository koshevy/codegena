import {
  extractTransitiveNodesFromSchema,
  type ExtractTransitiveNodesFromSchemaProps,
} from '@codegena/oas3-core/transitive-parser';
import {
  UltimateParser,
  type UltimateParserVisitor,
  type UltimateParserVisitorResultGroup,
} from '@codegena/oas3-core/ultimate-parser';
import type { Node as TsNode, SourceFile } from 'typescript';

import { TypescriptParserVisitor } from './typescript-parser-visitor';
import type { VisitorFnProps } from './typescript-parser-visitor-fn';

export type JsonSchemaToTypescriptProps = ExtractTransitiveNodesFromSchemaProps & {
  mode: 'singleFile' | 'separateFiles';
  rootSchemaTypeName?: string;
  typescriptVisitorOptions?: VisitorFnProps['options'];
};

export function jsonSchemaToTypescript(
  props: JsonSchemaToTypescriptProps,
): Promise<UltimateParserVisitorResultGroup<SourceFile, TsNode>[]>;
export function jsonSchemaToTypescript(
  props: JsonSchemaToTypescriptProps,
  additionalVisitors: UltimateParserVisitor[],
): Promise<UltimateParserVisitorResultGroup[]>;
export async function jsonSchemaToTypescript(
  {
    mode,
    rootSchemaTypeName,
    typescriptVisitorOptions,
    ...otherProps
  }: JsonSchemaToTypescriptProps,
  additionalVisitors: UltimateParserVisitor[] = [],
): Promise<UltimateParserVisitorResultGroup[]> {
  const transitiveNodes = extractTransitiveNodesFromSchema(otherProps).map((node) => (
    rootSchemaTypeName && !node.name
      ? { ...node, suggestedName: rootSchemaTypeName }
      : node
  ));

  const typescriptVisitor: UltimateParserVisitor<
    TsNode,
    SourceFile
  > = new TypescriptParserVisitor(
    undefined,
    typescriptVisitorOptions,
  );

  const visitors = [typescriptVisitor, ...additionalVisitors];
  const parser = new UltimateParser(visitors, otherProps.logger);

  const groups: UltimateParserVisitorResultGroup[] = [];

  async function renderVisitorGroups(
    previousGroups: Promise<UltimateParserVisitorResultGroup[] | undefined>,
    visitor: UltimateParserVisitor,
  ): Promise<UltimateParserVisitorResultGroup[]> {
    const primaryGroups = await previousGroups;

    if ('setPrimaryGroups' in visitor && typeof visitor.setPrimaryGroups === 'function') {
      visitor.setPrimaryGroups(primaryGroups ?? []);
    }

    const rendered = mode === 'singleFile'
      ? [parser.renderAllTransitiveNodesInSingleFile(visitor, transitiveNodes)]
      : await parser.renderAllTransitiveNodesGrouped(visitor, transitiveNodes);

    groups.push(...rendered);

    return primaryGroups ?? rendered;
  }

  await visitors.reduce(
    (previousGroups, visitor) => renderVisitorGroups(previousGroups, visitor),
    Promise.resolve<UltimateParserVisitorResultGroup[] | undefined>(undefined),
  );

  return groups;
}

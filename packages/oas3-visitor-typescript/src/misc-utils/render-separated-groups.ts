import type {
  UltimateParserVisitorResultGroup,
} from '@codegena/oas3-core/ultimate-parser';
import type { Node as TsNode, SourceFile, Statement } from 'typescript';

import { attachRelatedGroups } from './attach-related-groups';
import type { SeparatedGroupPlan } from './plan-separated-groups';
import {
  createBarrelSourceFile,
  createDocumentSourceFile,
  planTypeBarrels,
} from './separated-oas-barrels';
import { createAstToString, createGroupSourceFile } from '../ast-utils';
import type { TypescriptParserVisitorResult } from '../typescript-parser-visitor-result';

type RenderedGroup = UltimateParserVisitorResultGroup<SourceFile, TsNode>;

export async function renderSeparatedGroups(
  groups: SeparatedGroupPlan[],
  renderImports: (
    result: TypescriptParserVisitorResult,
    owner: TypescriptParserVisitorResult,
  ) => Promise<Statement[]>,
): Promise<RenderedGroup[]> {
  const document = groups.find(({ root }) => (
    root.transitiveNode.type === 'openApiDocument'
  ));
  const barrels = document ? planTypeBarrels(groups, document.fileName) : [];
  const barrelsByFile = new Map(barrels.flatMap((barrel) => (
    (barrel.operationFiles.length ? barrel.operationFiles : [barrel.fileName])
      .map((fileName) => [fileName, barrel] as const)
  )));
  const barreledSources = new Set(barrels.flatMap(({ sourceGroups }) => sourceGroups));
  const directSources = document
    ? groups.filter((group) => (
        group !== document
        && !barrelsByFile.has(group.fileName)
        && !barreledSources.has(group)
      ))
    : [];
  const documentSources = [
    ...barrels.filter(({ sourceGroups }) => sourceGroups.length),
    ...directSources.map((group) => ({
      fileName: group.fileName,
      sourceGroups: [group],
    })),
  ];

  async function renderGroup(plan: SeparatedGroupPlan): Promise<RenderedGroup> {
    const { root, groupedItems, fileName } = plan;
    const barrel = barrelsByFile.get(fileName);

    if (plan === document) {
      const renderedDocument = createDocumentSourceFile(plan, documentSources);

      return {
        ...renderedDocument,
        fileName,
        toString: createAstToString(renderedDocument.sourceFile, fileName),
      };
    }

    let sourceFile: SourceFile;

    if (barrel) {
      sourceFile = createBarrelSourceFile(barrel, fileName);
    }
    else {
      const combinedResult: TypescriptParserVisitorResult = {
        ...root,
        dependencies: [
          ...groupedItems.flatMap((item) => item.dependencies ?? []),
        ],
        shouldBeGroupedWith: groupedItems,
        importAliases: Object.assign(
          {},
          ...groupedItems.map((item) => item.importAliases ?? {}),
        ),
      };

      const imports = await renderImports(combinedResult, root);

      sourceFile = createGroupSourceFile(fileName, imports, groupedItems);
    }

    return {
      fileName,
      groupedItems: barrel ? [] : groupedItems,
      sourceFile,
      toString: createAstToString(sourceFile, fileName),
    };
  }

  const renderedGroups = await Promise.all(groups.map((plan) => renderGroup(plan)));

  const renderedNames = new Set(renderedGroups.map(({ fileName }) => fileName));
  const newBarrels = barrels.filter(({ fileName }) => !renderedNames.has(fileName));

  renderedGroups.push(...newBarrels.map((barrel) => {
    const sourceFile = createBarrelSourceFile(barrel);

    return {
      fileName: barrel.fileName,
      groupedItems: [],
      sourceFile,
      toString: createAstToString(sourceFile, barrel.fileName),
    };
  }));

  await attachRelatedGroups(renderedGroups);

  const renderedByFile = new Map(renderedGroups.map((group) => [group.fileName, group]));

  renderedGroups.forEach((group) => {
    const barrel = barrelsByFile.get(group.fileName);
    const sources = group.fileName === document?.fileName
      ? documentSources
      : barrel?.sourceGroups;

    if (sources) {
      group.relatedGroups = sources.flatMap(({ fileName }) => (
        renderedByFile.get(fileName) ?? []
      ));
    }
  });

  return renderedGroups;
}

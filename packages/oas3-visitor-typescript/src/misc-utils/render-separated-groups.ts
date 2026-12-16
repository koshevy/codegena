import type {
  UltimateParserVisitorResultGroup,
} from '@codegena/oas3-core/ultimate-parser';
import type { Node as TsNode, SourceFile, Statement } from 'typescript';

import { attachRelatedGroups } from './attach-related-groups';
import type { SeparatedGroupPlan } from './plan-separated-groups';
import {
  type BarrelPlan,
  createBarrelSourceFile,
  createDocumentSourceFile,
  planTypeBarrels,
} from './separated-oas-barrels';
import { createGroupSourceFile, withSourceFileToString } from '../ast-utils';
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

  const barrelsByFile = new Map(barrels.flatMap((barrel) => {
    const fileNames = barrel.operationFiles.length
      ? barrel.operationFiles
      : [barrel.fileName];

    return fileNames.map((fileName) => [fileName, barrel] as const);
  }));

  const groupsInBarrels = new Set(barrels.flatMap(({ sourceGroups }) => sourceGroups));

  const directSources = document
    ? groups.filter((group) => (
        group !== document
        && !barrelsByFile.has(group.fileName)
        && !groupsInBarrels.has(group)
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
    const { fileName, groupedItems, root } = plan;

    if (plan === document) {
      return withSourceFileToString({
        ...createDocumentSourceFile(plan, documentSources),
        fileName,
      });
    }

    const barrel = barrelsByFile.get(fileName);

    if (barrel) {
      return mapBarrelToRenderedGroup(barrel, fileName);
    }

    const combinedResult: TypescriptParserVisitorResult = {
      ...root,
      dependencies: groupedItems.flatMap((item) => item.dependencies ?? []),
      shouldBeGroupedWith: groupedItems,
      importAliases: Object.assign(
        {},
        ...groupedItems.map((item) => item.importAliases ?? {}),
      ),
    };

    const imports = await renderImports(combinedResult, root);
    const sourceFile = createGroupSourceFile(fileName, imports, groupedItems);

    return withSourceFileToString({
      fileName,
      groupedItems,
      sourceFile,
    });
  }

  const renderedGroups = await Promise.all(groups.map((plan) => renderGroup(plan)));

  const syntheticBarrels = barrels
    .filter(({ operationFiles }) => !operationFiles.length)
    .map((barrel) => mapBarrelToRenderedGroup(barrel));

  renderedGroups.push(...syntheticBarrels);

  await attachRelatedGroups(renderedGroups);

  if (!document) {
    return renderedGroups;
  }

  const documentFileName = document.fileName;
  const renderedByFile = new Map(renderedGroups.map((group) => [group.fileName, group]));

  function attachBarrelSources(group: RenderedGroup): void {
    const { fileName } = group;
    const sources = fileName === documentFileName
      ? documentSources
      : barrelsByFile.get(fileName)?.sourceGroups;

    if (!sources) {
      return;
    }

    group.relatedGroups = sources.flatMap((source) => (
      renderedByFile.get(source.fileName) ?? []
    ));
  }

  renderedGroups.forEach((group) => attachBarrelSources(group));

  return renderedGroups;
}

function mapBarrelToRenderedGroup(
  barrel: BarrelPlan,
  fileName = barrel.fileName,
): RenderedGroup {
  return withSourceFileToString({
    fileName,
    groupedItems: [],
    sourceFile: createBarrelSourceFile(barrel, fileName),
  });
}

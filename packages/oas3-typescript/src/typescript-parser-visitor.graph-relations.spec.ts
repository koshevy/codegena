import type { GraphPayloadEdge } from '@codegena/graph-core';
import { convertSourceToGraph } from '@codegena/graph-core/conversion';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { posix } from 'node:path';
import {
  createSourceFile,
  isConditionalTypeNode,
  isExportDeclaration,
  isIdentifier,
  isImportDeclaration,
  isInterfaceDeclaration,
  isModuleDeclaration,
  isStringLiteral,
  isTypeAliasDeclaration,
  isTypeReferenceNode,
  ScriptTarget,
  type SourceFile,
  type Statement,
  type TypeNode,
} from 'typescript';

import { TypescriptParserVisitor } from './typescript-parser-visitor';

const resolveSpec = createRequire(__filename).resolve;

interface Projection {
  base: string;
  fileName: string;
  mode: 'Writable' | 'Readable';
  name: string;
}

describe('TypeScript generated graph relations', () => {
  it.each([
    {
      fixture: 'oas3-onepassword-connect-property-access.json',
      fileCount: 85,
      importCount: 138,
      modelCount: 66,
      projectionCount: 5,
    },
    {
      fixture: 'oas3-api-github-com.json',
      fileCount: 5257,
      importCount: 8294,
      modelCount: 3981,
      projectionCount: 0,
    },
  ])('matches every model location and file connection in $fixture', async ({
    fixture,
    fileCount,
    importCount,
    modelCount,
    projectionCount,
  }) => {
    const sourceText = await readFile(
      resolveSpec(`@codegena/oas3-example-specs/${fixture}`), 'utf8',
    );

    const graph = await convertSourceToGraph({
      sourceFileId: fixture,
      sourceText,
    }, [new TypescriptParserVisitor()]);

    const files = graph.nodes.flatMap(({ data, id }) => (
      data.kind === 'group' ? [createSourceFile(id, data.text, ScriptTarget.Latest)] : []
    ));

    expect(files).toHaveLength(fileCount);

    const filesById = new Map(files.map((file) => [file.fileName, file]));

    expect(filesById.size).toBe(fileCount);

    const expectedImports = files.flatMap(({ fileName, statements }) => (
      statements.flatMap((statement) => {
        const specifier = getLocalSpecifier(statement);

        return specifier
          ? [`${fileName}->${resolveTarget(fileName, specifier, filesById)}`]
          : [];
      })
    ));

    const expectedModels = files.flatMap(({ fileName, statements }) => (
      statements.flatMap((statement) => (
        isInterfaceDeclaration(statement)
        || isTypeAliasDeclaration(statement)
        || isModuleDeclaration(statement)
          ? [`${fileName}::${statement.name.text}`]
          : []
      ))
    ));

    const modelNodes = graph.nodes.flatMap(({ data, parentId }) => (
      data.kind === 'item' ? [`${parentId}::${data.identifierName}`] : []
    ));

    expect(expectedModels).toHaveLength(modelCount);
    expect(modelNodes.toSorted()).toEqual(expectedModels.toSorted());

    const relations = Map.groupBy(graph.edges, ({ data }) => data.relation);
    const imports = relations.get('import') ?? [];

    expect(expectedImports).toHaveLength(importCount);
    expect(readEdges(imports)).toEqual(expectedImports.toSorted());
    expect(readEdges(relations.get('reference') ?? [])).toEqual([]);
    expectProjectionPaths(filesById, imports, projectionCount);

    const expectedPlacement = graph.nodes.flatMap(({ data, id, parentId }) => {
      if (id === '.' || data.kind === 'item') {
        return [];
      }

      const expectedParent = posix.dirname(id);

      expect(parentId).toBe(expectedParent);

      return [`${expectedParent}->${id}`];
    });

    expect(readEdges(relations.get('placement') ?? []))
      .toEqual(expectedPlacement.toSorted());
  }, 30000);
});

function getLocalSpecifier(statement: Statement): string | undefined {
  if (!isImportDeclaration(statement) && !isExportDeclaration(statement)) {
    return undefined;
  }

  const specifier = statement.moduleSpecifier;

  return specifier && isStringLiteral(specifier) && specifier.text.startsWith('.')
    ? specifier.text
    : undefined;
}

function resolveTarget(
  source: string,
  specifier: string,
  filesById: ReadonlyMap<string, SourceFile>,
): string {
  const path = posix.join(posix.dirname(source), specifier);
  const target = [path, `${path}.ts`, posix.join(path, 'index.ts')]
    .find((candidate) => filesById.has(candidate));

  if (!target) {
    throw new Error(`Missing generated module ${specifier} imported by ${source}.`);
  }

  return target;
}

function readEdges(edges: GraphPayloadEdge[]): string[] {
  return edges.map(({ source, target }) => `${source}->${target}`).toSorted();
}

function expectProjectionPaths(
  filesById: ReadonlyMap<string, SourceFile>,
  imports: GraphPayloadEdge[],
  projectionCount: number,
): void {
  const projections = filesById.values()
    .flatMap((file) => readProjections(file))
    .toArray();

  expect(projections).toHaveLength(projectionCount);

  const projectionFiles = new Set(projections.map(({ fileName }) => fileName));
  const importsBySource = Map.groupBy(imports, ({ source }) => source);
  const importsByTarget = Map.groupBy(imports, ({ target }) => target);
  const usedModes = new Set<string>();
  const checkedConsumers = new Set<string>();

  projections.forEach((projection) => checkProjection(projection));

  function checkProjection({ base, fileName, mode, name }: Projection): void {
    const targets = importsBySource.get(fileName) ?? [];

    expect(targets).toHaveLength(1);

    const modelId = targets[0].target;
    const model = filesById.get(modelId);

    expect(projectionFiles.has(modelId)).toBe(false);
    expect(model?.statements.some((statement) => (
      (isTypeAliasDeclaration(statement) || isInterfaceDeclaration(statement))
      && statement.name.text === base
    ))).toBe(true);

    const modeId = `${modelId}::${mode}`;

    expect(usedModes.has(modeId)).toBe(false);
    usedModes.add(modeId);

    checkConsumers(fileName, name, mode);

    const prefix = mode === 'Writable' ? 'request-' : 'response-';

    (importsByTarget.get(modelId) ?? []).forEach(({ source }) => {
      if (posix.basename(source).startsWith(prefix)) {
        expect(getBodyModels(filesById.get(source))).not.toContain(base);
      }
    });
  }

  function checkConsumers(
    fileName: string,
    name: string,
    mode: Projection['mode'],
  ): void {
    if (checkedConsumers.has(fileName)) {
      return;
    }

    checkedConsumers.add(fileName);

    const incoming = importsByTarget.get(fileName) ?? [];

    expect(posix.basename(fileName))
      .not.toMatch(/^(?:(?:path|query)-parameters|(?:request|response)-headers)-/);

    const consumers = incoming.filter(({ source }) => (
      posix.basename(source) !== 'index.ts'
    ));

    expect(consumers.length).toBeGreaterThan(0);

    const prefix = mode === 'Writable' ? 'request-' : 'response-';

    for (const { source } of consumers) {
      const consumerFile = posix.basename(source);
      const file = filesById.get(source);

      if (consumerFile.startsWith(prefix)) {
        expect(consumerFile).not.toMatch(/^(?:request|response)-headers-/);
        expect(getBodyModels(file)).toContain(name);
        continue;
      }

      // Each intermediate model must use the same direction as the body.
      const parent = file?.statements.find((statement) => (
        isTypeAliasDeclaration(statement) || isInterfaceDeclaration(statement)
      ));

      if (!parent) {
        throw new Error(`Expected a ${mode} model in ${source} importing ${name}.`);
      }

      expect(parent.name.text.endsWith(mode)).toBe(true);
      expect(parent.getText(file)).toContain(name);
      checkConsumers(source, parent.name.text, mode);
    }
  }
}

function readProjections(file: SourceFile): Projection[] {
  return file.statements.flatMap((statement) => readProjection(statement));

  function readProjection(statement: Statement): Projection[] {
    if (!isTypeAliasDeclaration(statement)) {
      return [];
    }

    const { name, type } = statement;

    if (!isTypeReferenceNode(type)
      || !isIdentifier(type.typeName)
      || type.typeName.text !== 'Omit'
    ) {
      return [];
    }

    const [base] = type.typeArguments ?? [];

    if (!base || !isTypeReferenceNode(base) || !isIdentifier(base.typeName)) {
      throw new Error(`Missing original model for ${name.text}.`);
    }

    const mode = name.text.endsWith('Writable') ? 'Writable' : 'Readable';

    expect(name.text).toBe(`${base.typeName.text}${mode}`);

    return [{ base: base.typeName.text, fileName: file.fileName, mode, name: name.text }];
  }
}

function getBodyModels(file: SourceFile | undefined): string[] {
  return file?.statements.filter(isTypeAliasDeclaration)
    .flatMap(({ type }) => getDirectModels(type)) ?? [];
}

function getDirectModels(type: TypeNode): string[] {
  if (isConditionalTypeNode(type)) {
    return [...getDirectModels(type.trueType), ...getDirectModels(type.falseType)];
  }

  return isTypeReferenceNode(type) && isIdentifier(type.typeName)
    ? [type.typeName.text]
    : [];
}

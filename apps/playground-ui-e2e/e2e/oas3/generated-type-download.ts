import { expect, type Page } from '@playwright/test';
import { unzipSync } from 'fflate';
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import {
  createProgram,
  flattenDiagnosticMessageText,
  forEachChild,
  getPreEmitDiagnostics,
  isExpressionWithTypeArguments,
  isIdentifier,
  isInterfaceDeclaration,
  isTypeAliasDeclaration,
  isTypeReferenceNode,
  ModuleKind,
  ModuleResolutionKind,
  ScriptTarget,
  SymbolFlags,
  type InterfaceDeclaration,
  type Node,
  type Program,
  type TypeAliasDeclaration,
  type TypeChecker,
} from 'typescript';

interface OmitProjection {
  base: string;
  keys: string[];
  name: string;
}

export async function compileGeneratedDownload(
  page: Page,
  output: string,
): Promise<Program> {
  await page.getByRole('button', { name: 'Show details' }).click();
  await page.getByRole('button', { name: 'Download all files' }).click();

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Download zip-file' }).click(),
  ]);

  const archive = unzipSync(await readFile(await download.path()));

  const paths = await writeGeneratedFiles(archive, output);

  const program = createProgram(paths, {
    module: ModuleKind.ESNext,
    moduleResolution: ModuleResolutionKind.Bundler,
    noEmit: true,
    strict: true,
    target: ScriptTarget.ES2022,
    types: [],
  });

  expectValidTypeScript(program);

  return program;
}

export async function compileConsumer(
  program: Program,
  output: string,
  fixture: string,
): Promise<Program> {
  const consumer = join(output, `${fixture}.ts`);

  await copyFile(join(__dirname, '__fixtures__', `${fixture}.ts.template`), consumer);

  return createProgram({
    oldProgram: program,
    options: program.getCompilerOptions(),
    rootNames: [...program.getRootFileNames(), consumer],
  });
}

export function expectValidTypeScript(program: Program): void {
  const diagnostics = getPreEmitDiagnostics(program).map(({ messageText }) => (
    flattenDiagnosticMessageText(messageText, '\n')
  ));

  expect(diagnostics).toEqual([]);
}

export function getTypeDeclarations(
  program: Program,
): (InterfaceDeclaration | TypeAliasDeclaration)[] {
  return program.getRootFileNames().flatMap((file) => (
    program.getSourceFile(file)?.statements.filter(isTypeDeclaration) ?? []
  ));
}

export function getOmitProjections(
  program: Program,
  typeCount: number,
): OmitProjection[] {
  const declarations = getTypeDeclarations(program);
  const names = new Set(declarations.map(({ name }) => name.text));

  expect(declarations).toHaveLength(typeCount);
  expect(names.size).toBe(typeCount);

  const checker = program.getTypeChecker();

  return declarations.filter(isTypeAliasDeclaration)
    .flatMap((alias) => readProjection(alias, checker))
    .toSorted((first, second) => first.name.localeCompare(second.name));
}

export function getImportedTypeReferences(program: Program, file: string): string[] {
  const source = program.getSourceFile(file);

  if (!source) {
    throw new Error(`Missing generated file ${file}.`);
  }

  const checker = program.getTypeChecker();
  const references: string[] = [];

  function visit(node: Node): void {
    if (isTypeReferenceNode(node) || isExpressionWithTypeArguments(node)) {
      const name = isTypeReferenceNode(node) ? node.typeName : node.expression;
      const original = getImportedType(name, checker);

      if (original) {
        references.push(original);
      }
    }

    forEachChild(node, visit);
  }

  visit(source);

  return references.toSorted();
}

async function writeGeneratedFiles(
  archive: Record<string, Uint8Array>,
  output: string,
): Promise<string[]> {
  const paths: string[] = [];

  for (const [fileName, contents] of Object.entries(archive)) {
    if (!/^(?:[\w-]+\/)*[\w-]+\.ts$/.test(fileName)) {
      throw new Error(`Unexpected generated file ${fileName}.`);
    }

    const path = join(output, fileName);

    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, contents);
    paths.push(path);
  }

  return paths;
}

function isTypeDeclaration(
  node: Node,
): node is InterfaceDeclaration | TypeAliasDeclaration {
  return isInterfaceDeclaration(node) || isTypeAliasDeclaration(node);
}

function getImportedType(node: Node, checker: TypeChecker): string | undefined {
  const imported = checker.getSymbolAtLocation(node);

  return imported && (imported.flags & SymbolFlags.Alias)
    ? checker.getAliasedSymbol(imported).name
    : undefined;
}

function readProjection(
  alias: TypeAliasDeclaration,
  checker: TypeChecker,
): OmitProjection[] {
  const { name, type } = alias;

  if (!isTypeReferenceNode(type)
    || !isIdentifier(type.typeName)
    || type.typeName.text !== 'Omit'
  ) {
    return [];
  }

  const [baseType, omittedType] = type.typeArguments ?? [];

  if (!baseType || !omittedType || !isTypeReferenceNode(baseType)) {
    throw new Error(`Expected ${name.text} to omit properties from a named type.`);
  }

  const base = getImportedType(baseType.typeName, checker);

  if (!base) {
    throw new Error(`Expected ${name.text} to import its original type.`);
  }

  const original = checker.getTypeAtLocation(baseType);
  const omitted = checker.getTypeAtLocation(omittedType);

  const keys = (omitted.isUnion() ? omitted.types : [omitted]).map((key) => {
    if (!key.isStringLiteral() || !checker.getPropertyOfType(original, key.value)) {
      throw new Error(`Expected ${name.text} to omit a property of ${base}.`);
    }

    return key.value;
  });

  return [{ base, keys: keys.toSorted(), name: name.text }];
}

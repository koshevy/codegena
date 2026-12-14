import type {
  EntrypointRecordTransitiveNode,
  StructureTransitiveNode,
  TransitiveNode,
} from '@codegena/oas3-core/transitive-node';
import type {
  ProgrammingLanguageInfo,
  UltimateParserVisitor,
  UltimateParserVisitorParsingProps,
  UltimateParserVisitorResult,
  UltimateParserVisitorResultGroup,
} from '@codegena/oas3-core/ultimate-parser';
import { posix } from 'pathe';
import {
  createSourceFile, factory, type Node, ScriptTarget, SyntaxKind,
} from 'typescript';

import { createGuardCompiler } from './compile-validators';
import { createGuard } from './create-guard';
import {
  createGuardFile, formatGuard, type GuardGroup,
} from './create-guard-file';
import {
  getGuardPlan, type GuardPlan, isParameterStructure,
} from './get-guard-plan';
import { renderGuards } from './render-guards';

type Result = UltimateParserVisitorResult<Node>;
type GuardModule = ReturnType<ReturnType<typeof createGuardCompiler>['renderModule']>;
type GuardFile = GuardGroup & { relatedGroups: GuardGroup[] };
type ParameterProperties = NonNullable<StructureTransitiveNode['properties']>;

function declarationKey(node: TransitiveNode): object {
  if (node.type === 'responseHeadersRecord') {
    return node.headers;
  }

  return isParameterStructure(node) ? node.properties ?? node : node.source.node;
}

function relatedType(guard: Result): Result {
  const type = guard.dependencies?.[0];

  if (!type || typeof type === 'function') {
    throw new Error('Missing related type');
  }

  return type;
}

export class TypescriptTypeguardParserVisitor implements
  UltimateParserVisitor<Node, GuardGroup['sourceFile']> {
  private conversion: {
    compiler?: ReturnType<typeof createGuardCompiler>;
    plansByNode: WeakMap<TransitiveNode, GuardPlan>;
  } = { plansByNode: new WeakMap() };

  private readonly sourceLocation?: string;
  private parameterGroups = new WeakSet<ParameterProperties>();
  private declarations = new WeakMap<
    ReturnType<typeof declarationKey>,
    { type: Result; group: GuardGroup; fileName: string }
  >();

  constructor(options?: { sourceLocation?: string }) {
    this.sourceLocation = options?.sourceLocation;
  }

  setPrimaryGroups(
    groups: readonly UltimateParserVisitorResultGroup<object, Node>[],
  ): void {
    this.declarations = new WeakMap();
    this.parameterGroups = new WeakSet();

    groups.forEach((group) => group.groupedItems.forEach((type) => {
      const { transitiveNode } = type;

      if (transitiveNode.type === 'openApiDocument') {
        transitiveNode.entrypoints.forEach((entrypoint) => (
          this.registerOperationParameters(entrypoint)
        ));
      }

      this.declarations.set(declarationKey(transitiveNode), {
        type, group, fileName: group.fileName,
      });
    }));
  }

  prepareToRender(): void {
    this.conversion = { plansByNode: new WeakMap() };
  }

  getProgrammingLanguageInfo(): ProgrammingLanguageInfo {
    return { programmingLanguage: 'TypeScript', programmingLanguageVersion: '6.x' };
  }

  renderTransitiveNodeWithoutImports(
    props: UltimateParserVisitorParsingProps<Node>,
  ): Result {
    const { transitiveNode } = props;

    if (isParameterStructure(transitiveNode)
      && (!transitiveNode.properties
        || !this.parameterGroups.has(transitiveNode.properties))) {
      return this.createFallbackType(transitiveNode);
    }

    const declaration = this.declarations.get(declarationKey(transitiveNode));

    if (!declaration || transitiveNode.isInline) {
      return this.createFallbackType(transitiveNode);
    }

    const { conversion } = this;
    const plan = conversion.plansByNode.get(transitiveNode)
      ?? getGuardPlan(transitiveNode);

    if (!plan) {
      return this.createFallbackType(transitiveNode);
    }

    conversion.plansByNode.set(transitiveNode, plan);

    const guard = createGuard(
      transitiveNode, declaration, plan, (schema) => {
        const origin = 'type' in schema ? schema.source : schema;

        conversion.compiler ??= createGuardCompiler(
          origin, conversion.plansByNode, this.sourceLocation,
        );

        return conversion.compiler.compileValidator(schema);
      },
      { language: this.getProgrammingLanguageInfo(), logger: props.logger },
    );

    return guard ?? this.createFallbackType(transitiveNode);
  }

  createFallbackType(transitiveNode: TransitiveNode): Result {
    return {
      ...this.getProgrammingLanguageInfo(),
      ast: factory.createKeywordTypeNode(SyntaxKind.UnknownKeyword),
      relativeFilePath: '',
      transitiveNode,
      toString: async () => '',
    };
  }

  async renderTransitiveNodeImports(
    guard: Result, declarations = this.declarations,
  ): Promise<Node[]> {
    if (!guard.identifierName) {
      return [];
    }

    const type = relatedType(guard);
    const file = declarations.get(declarationKey(type.transitiveNode))?.fileName;

    if (!file) {
      throw new Error('Missing output file for ' + type.identifierName);
    }

    const typeName = type.identifierName;

    const typePath = posix.relative(posix.dirname(guard.relativeFilePath), file)
      .replace(/\.ts$/, '');
    const source = createSourceFile(
      'imports.ts', renderGuards({ typeName, typePath }), ScriptTarget.Latest, true,
    );

    return [...source.statements];
  }

  groupInSingleFile(results: Result[]): GuardGroup {
    const guards = results.filter((item) => item.identifierName);

    const first = guards[0];
    const typeFile = first
      && this.declarations.get(declarationKey(first.transitiveNode))?.fileName;
    const { dir, base } = posix.parse(typeFile ?? 'types.ts');
    const fileName = posix.join('_ajv-validators', dir, 'is-' + base);

    return this.renderGuardFile(fileName, guards);
  }

  async groupInSeparatedFiles(results: Result[]): Promise<GuardGroup[]> {
    const guards = results.filter((item) => item.identifierName);

    const { conversion } = this;
    const modules: GuardModule[] = [];

    const groups = guards.map((guard, index) => (
      this.renderGuardFile(guard.relativeFilePath, [guard], () => modules[index])
    ));

    await Promise.all(guards.map((guard) => guard.toString()));

    const { compiler } = conversion;

    groups.forEach((group) => compiler?.registerGuard(group));

    function linkGroup(group: GuardFile): void {
      const module = compiler?.renderModule(group.groupedItems, group.fileName);

      modules.push(module);
      module?.validatorImports.forEach(({ group: importedGroup }) => {
        if (!group.relatedGroups.includes(importedGroup)) {
          group.relatedGroups.push(importedGroup);
        }
      });
    }

    groups.forEach((group) => linkGroup(group));

    return groups;
  }

  private registerOperationParameters({
    pathParameters,
    queryParameters,
    request,
  }: EntrypointRecordTransitiveNode): void {
    [pathParameters, queryParameters, request?.headers].forEach((parameters) => {
      if (parameters?.properties) {
        this.parameterGroups.add(parameters.properties);
      }
    });
  }

  private renderGuardFile(
    fileName: string, guards: Result[], readModule?: () => GuardModule,
  ): GuardFile {
    const { conversion, declarations } = this;
    const relatedGroups: GuardGroup[] = [];

    guards.forEach((guard) => {
      const { transitiveNode } = relatedType(guard);
      const typeGroup = declarations.get(declarationKey(transitiveNode))?.group;

      if (typeGroup && !relatedGroups.includes(typeGroup)) {
        relatedGroups.push(typeGroup);
      }
    });

    const group = createGuardFile(fileName, async () => {
      const statements = await Promise.all(guards.map((guard) => (
        this.renderTransitiveNodeImports(guard, declarations)
      )));

      // Emit identical type imports only once when guards share a file.
      const imports = new Set(statements.flat().map(
        (node) => node.getText()),
      );

      const bodies = await Promise.all(
        guards.map((guard) => guard.toString()),
      );

      const module = readModule
        ? readModule()
        : conversion.compiler?.renderModule(guards, fileName);

      const hasMatrixGuard = guards.some((guard) => (
        guard.ast.kind === SyntaxKind.FunctionDeclaration
      ));

      const header = renderGuards({ imports, ...module });

      const compiled = (module || hasMatrixGuard) && renderGuards({
        ...module, hasMatrixGuard,
      });

      return formatGuard([header, ...bodies, compiled].filter(Boolean).join('\n'));
    }, guards);

    return { ...group, relatedGroups };
  }
}

import type { Logger } from '@codegena/oas3-core/logger';
import type { TransitiveNode } from '@codegena/oas3-core/transitive-node';
import type {
  ProgrammingLanguageInfo, UltimateParserVisitorResult,
} from '@codegena/oas3-core/ultimate-parser';
import { posix } from 'pathe';
import { RE2JSSyntaxException } from 're2js';
import {
  createSourceFile, isInterfaceDeclaration, isTypeAliasDeclaration, JSDocParsingMode,
  type Node, ScriptTarget,
} from 'typescript';

import { formatGuard, type GuardGroup } from './create-guard-file';
import type { GuardCase, GuardPlan, GuardSchema } from './get-guard-plan';
import { renderGuards } from './render-guards';

export interface GuardDeclaration {
  type: UltimateParserVisitorResult<Node>;
  group: GuardGroup;
}

export function createGuard(
  transitiveNode: TransitiveNode,
  { type, group }: GuardDeclaration,
  plan: GuardPlan,
  compileValidator: (schema: GuardSchema) => Promise<string>,
  { language, logger }: { language: ProgrammingLanguageInfo; logger?: Logger },
): UltimateParserVisitorResult<Node> | null {
  const { ast, identifierName: name } = type;

  const isGuardableType = isTypeAliasDeclaration(ast) || isInterfaceDeclaration(ast);

  if (!name || !isGuardableType) {
    return null;
  }

  const requiresTypeArguments = ast.typeParameters?.some((param) => !param.default);

  if (requiresTypeArguments) {
    return null;
  }

  const relativeFilePath = posix.join(
    '_ajv-validators', posix.dirname(group.fileName),
    'is-' + posix.basename(type.relativeFilePath),
  );

  const guardName = 'is' + name;
  const template = { guardName, typeName: name, selectors: plan.selectors };
  const wrapper = renderGuards({ ...template, cases: [] });

  function declaration(text: string): Node {
    // Parsed JSDoc adds parent links that cannot be serialized in the graph.
    return createSourceFile(relativeFilePath, text, {
      languageVersion: ScriptTarget.Latest,
      jsDocParsingMode: JSDocParsingMode.ParseNone,
    }).statements[0];
  }

  let rendered: Promise<string> | undefined;

  async function compileCase(
    entry: GuardCase,
  ): Promise<GuardCase & { validator?: string; hasUnsupportedPattern?: boolean }> {
    if (!entry.schema) {
      return entry;
    }

    try {
      return { ...entry, validator: await compileValidator(entry.schema) };
    }
    catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      const source = 'type' in entry.schema ? entry.schema.source : entry.schema;
      const { node, sourceFileId } = source;

      const selector = [entry.code, entry.contentType].filter((value) => (
        value !== undefined
      )).join(' ');
      const target = plan.selectors ? `${guardName} (${selector})` : guardName;

      const hasUnsupportedPattern = error instanceof RE2JSSyntaxException;
      const subject = plan.selectors ? 'This alternative' : 'It';
      const behavior = hasUnsupportedPattern ? 'rejects' : 'accepts';

      const outcome = `${subject} ${behavior} every value.`;

      logger?.warn({ node, sourceFileId },
        `Schema compilation failed for ${target}. ${outcome} ${detail}`);

      return { ...entry, hasUnsupportedPattern };
    }
  }

  async function render(): Promise<string> {
    const cases = await Promise.all(plan.cases.map((entry) => compileCase(entry)));
    const [{ validator, hasUnsupportedPattern }] = cases;

    const text = renderGuards({
      ...template, cases, validator, hasUnsupportedPattern, failed: !validator,
    });

    result.ast = declaration(text);

    return formatGuard(text);
  }

  const result: UltimateParserVisitorResult<Node> = {
    ...language,
    transitiveNode,
    relativeFilePath,
    ast: declaration(wrapper),
    declarationType: 'Function',
    dependencies: [type],
    identifierName: guardName,
    keySnippet: (plan.selectors ? 'export function ' : 'export const ') + guardName,
    toString: () => rendered ??= render(),
  };

  return result;
}

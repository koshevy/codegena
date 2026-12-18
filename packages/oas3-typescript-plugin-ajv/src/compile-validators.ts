import type {
  StructureTransitiveNode, TransitiveNode,
} from '@codegena/oas3-core/transitive-node';
import type { UltimateParserVisitorResult } from '@codegena/oas3-core/ultimate-parser';
import Ajv, { type AnySchema, type AnySchemaObject } from 'ajv';
import Ajv2019 from 'ajv/dist/2019.js';
import Ajv2020 from 'ajv/dist/2020.js';
import { _, Name } from 'ajv/dist/compile/codegen/index.js';
import { escapeFragment } from 'ajv/dist/compile/util.js';
import AjvDraft04 from 'ajv-draft-04';
import addFormats from 'ajv-formats';
import { getNodeValue } from 'jsonc-parser';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { RE2JS, RE2JSSyntaxException } from 're2js';

import { addBinaryKeyword, replaceBinaryStrings } from './binary-keyword';
import type { GuardGroup } from './create-guard-file';
import type { GuardCase, GuardPlan, GuardSchema } from './get-guard-plan';
import {
  createValidatorModuleLinker, type ValidatorImport,
} from './link-validator-modules';
import { parameterGroupSchema } from './parameter-group-schema';
import {
  loadGuardSchema, readSchemaValue, schemaWithBase, schemaUriResolver,
} from './schema-documents';

const requireFromCompiler = createRequire(import.meta.url);

// Give AJV's JSON Schema helpers ESM bindings in standalone output.
const runtimeHelpers: [string, string][] = [
  ['ajvEqual', 'ajv/dist/runtime/equal.js'],
  ['ajvLength', 'ajv/dist/runtime/ucs2length.js'],
];

const re2Pattern = Object.assign(
  (pattern: string): RE2JS => {
    // RE2JS translation can reinterpret a backreference as a literal or an escape.
    const hasBackreference = /(?:^|[^\\])(?:\\\\)*\\(?:[1-9]|k<)/u.test(pattern);

    if (hasBackreference) {
      throw new RE2JSSyntaxException('RE2JS does not support backreferences', pattern);
    }

    return RE2JS.compile(RE2JS.translateRegExp(pattern));
  },
  { code: '(pattern) => RE2JS.compile(RE2JS.translateRegExp(pattern))' },
);

function selectAjvConstructor(
  document: AnySchema,
): typeof Ajv | typeof Ajv2019 | typeof Ajv2020 | typeof AjvDraft04 {
  if (typeof document === 'boolean') {
    return Ajv2020;
  }

  const dialect = document.$schema ?? document['jsonSchemaDialect'];

  if (typeof dialect !== 'string') {
    const version = document['openapi'];
    const isOpenApi30 = typeof version === 'string' && version.startsWith('3.0.');

    return isOpenApi30 ? AjvDraft04 : Ajv2020;
  }

  if (dialect.includes('draft-04')) {
    return AjvDraft04;
  }

  if (dialect.includes('2019-09')) {
    return Ajv2019;
  }

  const isDraft2020 = dialect === 'https://spec.openapis.org/oas/3.1/dialect/base'
    || dialect.includes('2020-12');

  return isDraft2020 ? Ajv2020 : Ajv;
}

function readPointer(document: unknown, path: string[]): unknown {
  return path.reduce<unknown>((node, key) => (
    node && typeof node === 'object' ? Reflect.get(node, key) : undefined
  ), document);
}

export interface GuardModule {
  code: string;
  exports: string[];
  helpers: [string, string][];
  usesFormats: boolean;
  usesRe2Js: boolean;
  validatorImports: ValidatorImport[];
}

export function createGuardCompiler(
  origin: TransitiveNode['source'],
  plansByNode: Pick<WeakMap<TransitiveNode, GuardPlan>, 'get'>,
  location = origin.sourceFileId,
): {
  compileValidator(schema: GuardSchema): Promise<string>;
  registerGuard(group: GuardGroup): void;
  renderModule(
    guards: Pick<UltimateParserVisitorResult, 'transitiveNode'>[],
    fileName?: string, group?: GuardGroup,
  ): GuardModule | undefined;
} {
  let root = origin.node;

  while (root.parent) {
    root = root.parent;
  }

  const uri = /^https?:\/\//i.test(location)
    ? new URL(location)
    : pathToFileURL(location);

  const document = replaceBinaryStrings(readSchemaValue(getNodeValue(root), uri));
  const Compiler = selectAjvConstructor(document);

  const isDraft04 = Compiler === AjvDraft04;
  const isOpenApiDraft04 = isDraft04
    && typeof document !== 'boolean' && typeof document['openapi'] === 'string';
  const requiresLegacyId = isDraft04 && !isOpenApiDraft04;
  const idKey = requiresLegacyId ? 'id' : '$id';

  const links = createValidatorModuleLinker();

  const compiler = new Compiler({
    strict: false,
    strictNumbers: true,
    logger: false,
    allErrors: false,
    inlineRefs: false,
    code: {
      source: true,
      esm: true,
      lines: true,
      optimize: 2,
      formats: new Name('ajvFormats'),
      process: links.process,
      regExp: re2Pattern,
    },
    uriResolver: schemaUriResolver,
    loadSchema: async (ref) => (
      replaceBinaryStrings(await loadGuardSchema(ref, uri, idKey))
    ),
  });

  if (isOpenApiDraft04) {
    // OpenAPI examples can contain ordinary id fields, not legacy schema IDs.
    compiler.opts.schemaId = '$id';
  }

  if (Compiler === Ajv) {
    compiler.addMetaSchema(
      requireFromCompiler('ajv/dist/refs/json-schema-draft-06.json') as AnySchemaObject,
    );
  }

  runtimeHelpers.forEach(([binding, path]) => {
    const name = new Name(binding);

    compiler.scope.value('func', {
      ref: requireFromCompiler(path).default,
      code: _`(${name}.default ?? ${name})`,
    });
  });

  addFormats(compiler);
  addBinaryKeyword(compiler);
  compiler.addSchema(schemaWithBase(document, uri, idKey), uri.href);

  let parameterGroupCount = 0;

  const compiled = new WeakMap<GuardSchema, {
    reference: string; validator: string;
  }>();

  function mapCaseToEntry({ schema }: GuardCase): [string, string][] {
    const entry = schema && compiled.get(schema);

    return entry ? [[entry.validator, entry.reference]] : [];
  }

  function schemaReference(path: string[]): string {
    const pointer = path.map((key) => '/' + escapeFragment(key)).join('');

    return uri.href + '#' + pointer;
  }

  function registerParameterGroup(group: StructureTransitiveNode): string {
    const groupUri = new URL(uri);

    parameterGroupCount += 1;
    groupUri.searchParams.append('codegena-parameter-group', String(parameterGroupCount));
    compiler.addSchema(parameterGroupSchema(group, schemaReference), groupUri.href);

    return groupUri.href;
  }

  return {
    async compileValidator(schema) {
      const known = compiled.get(schema);

      if (known) {
        return known.validator;
      }

      const reference = 'type' in schema
        ? registerParameterGroup(schema)
        : schemaReference(schema.jsonPath);

      await compiler.compileAsync({ $ref: reference });

      const validate = compiler.getSchema(reference);

      if (!validate?.source || '$async' in validate) {
        throw new Error('Expected a synchronous guard for ' + reference);
      }

      const validator = validate.source.validateName.toString();

      compiled.set(schema, { reference, validator });

      return validator;
    },

    registerGuard(group) {
      const [guard] = group.groupedItems;
      const plan = plansByNode.get(guard.transitiveNode);

      if (plan?.selectors || !guard.identifierName) {
        return;
      }

      const schema = plan?.cases[0].schema;
      const entry = schema && compiled.get(schema);

      if (!entry) {
        return;
      }

      const value = 'type' in schema
        ? undefined
        : readPointer(document, schema.jsonPath);

      links.register(entry.validator, guard.identifierName, group, value);
    },

    renderModule(guards, fileName = '', group?) {
      const entries = guards.flatMap(({ transitiveNode }) => (
        plansByNode.get(transitiveNode)?.cases.flatMap((entry) => mapCaseToEntry(entry))
        ?? []
      ));

      if (!entries.length) {
        return;
      }

      const { code: module, exports, imports: validatorImports } = links.render(
        compiler, Object.fromEntries(entries), fileName, group,
      );

      const helpers = runtimeHelpers.filter(([binding]) => (
        module.includes(' = (' + binding + '.default ?? ')
      ));

      return {
        exports,
        helpers,
        validatorImports,
        usesFormats: module.includes(' = ajvFormats'),
        usesRe2Js: module.includes(re2Pattern.code),
        // The surrounding ES module owns strict mode and the public exports.
        code: module.replace(/^"use strict";\n/, '')
          .replaceAll(/^export const validate\d+ = validate\d+;\n/gm, ''),
      };
    },
  };
}

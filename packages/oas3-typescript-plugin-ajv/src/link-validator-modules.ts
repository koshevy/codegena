import type Ajv from 'ajv';
import {
  _, type Code, Name, nil, type ValueScopeName,
} from 'ajv/dist/compile/codegen/index.js';
import { SchemaEnv } from 'ajv/dist/compile/index.js';
import standaloneCode from 'ajv/dist/standalone/index.js';
import type { SourceCode } from 'ajv/dist/types/index.js';
import { createHash } from 'node:crypto';
import { posix } from 'pathe';

import type { GuardGroup } from './create-guard-file';

export interface ValidatorImport {
  alias: string;
  group: GuardGroup;
  name: string;
  path: string;
  wrapper?: string;
}

/**
 * The file that emits one validator. Other files import it by `name`: the
 * guard's name, or the AJV function name listed in that file's `exports`.
 */
interface ValidatorOwner {
  fileName: string;
  group?: GuardGroup;
  name: string;
  exports?: string[];
}

/**
 * Identifies a validator by its emitted code. Called validators, schema
 * constants and helpers are part of it, so equal digests behave the same.
 */
function createDigests(
  environments: ReadonlyMap<string, SchemaEnv>,
): (source: SourceCode) => string {
  const digests = new WeakMap<SourceCode, string>();
  const stackIndexes = new Map<SourceCode, number>();

  function targetOf(name: ValueScopeName): SourceCode | undefined {
    const ref: unknown = name.value?.ref;

    if (ref instanceof SchemaEnv) {
      return ref.validate?.source;
    }

    return name.prefix === 'validate'
      ? environments.get(name.toString())?.validate?.source
      : undefined;
  }

  // Returns the digest and the lowest stack index the validator recurses to.
  function visit(source: SourceCode): [string, number] {
    const known = digests.get(source);

    if (known) {
      return [known, Infinity];
    }

    const index = stackIndexes.get(source);

    if (index !== undefined) {
      return [`cycle ${stackIndexes.size - index}`, index];
    }

    let lowest = Infinity;
    const names = new Map([[source.validateName.toString(), 'self']]);

    stackIndexes.set(source, stackIndexes.size);
    Object.values(source.scopeValues).forEach((values) => values?.forEach((name) => {
      const target = targetOf(name);
      const [text, depth] = target
        ? visit(target)
        : [String(name.value?.code ?? name.toString()), Infinity];

      lowest = Math.min(lowest, depth);
      names.set(name.toString(), `${name.prefix} ${text}`);
    }));
    stackIndexes.delete(source);

    const code = [source.validateCode, String(source.evaluated ?? '')].join('\n')
      .replaceAll(/[\w$]+/g, (word) => names.get(word) ?? word);
    const digest = createHash('sha1').update(code).digest('base64');

    if (lowest >= stackIndexes.size) {
      digests.set(source, digest);
    }

    return [digest, lowest];
  }

  return (source) => visit(source)[0];
}

// A hoisted function, so guards can use it before an imported module loads.
function delegate(validator: string, target: string): string {
  return [
    `function ${validator}(data, options) {`,
    `  const valid = ${target}(data, options);`,
    `  ${validator}.errors = ${target}.errors;`,
    '  return valid;',
    '}',
  ].join('\n');
}

export function createValidatorModuleLinker(): {
  process(code: string, environment?: SchemaEnv): string;
  register(validator: string, name: string, group: GuardGroup, schema?: unknown): void;
  render(
    compiler: Ajv, entries: Record<string, string>, fileName: string, group?: GuardGroup,
  ): { code: string; exports: string[]; imports: ValidatorImport[] };
} {
  const environments = new Map<string, SchemaEnv>();
  const owners = new Map<string, ValidatorOwner>();
  const digest = createDigests(environments);

  function digestOf(validator: string): string | undefined {
    const source = environments.get(validator)?.validate?.source;

    return source && digest(source);
  }

  return {
    process(code: string, environment?: SchemaEnv): string {
      if (environment?.validateName) {
        environments.set(environment.validateName.toString(), environment);
      }

      return code;
    },

    // A guard owns its validator. The guard of the schema itself wins over
    // a guard that only references it, such as a request body with `$ref`.
    register(validator: string, name: string, group: GuardGroup, schema?: unknown): void {
      const key = digestOf(validator);

      const isOwnSchema = schema !== undefined
        && environments.get(validator)?.schema === schema;

      if (key && (isOwnSchema || !owners.has(key))) {
        owners.set(key, { fileName: group.fileName, group, name });
      }
    },

    render(compiler, entries, fileName, group) {
      const imports: ValidatorImport[] = [];
      const exports: string[] = [];
      const local = new Map<string, string>();
      const scopeCode = compiler.scope.scopeCode;

      // Returns the owner in another file, the name already emitted here,
      // or nothing when this file emits the validator.
      function claim(validator: string): ValidatorOwner | string | undefined {
        const key = digestOf(validator);
        const owner = key ? owners.get(key) : undefined;

        if (!key || (owner && owner.fileName !== fileName)) {
          return owner;
        }

        const emitted = local.get(key);

        if (emitted) {
          return emitted === validator ? undefined : emitted;
        }

        local.set(key, validator);
        owners.set(key, owner ?? { fileName, group, name: validator, exports });

        return undefined;
      }

      function importFrom(owner: ValidatorOwner, alias: string, wrapper?: string): void {
        if (!owner.group) {
          throw new Error(`Missing guard file for ${owner.name}`);
        }

        if (owner.exports && !owner.exports.includes(owner.name)) {
          owner.exports.push(owner.name);
        }

        const targetFile = owner.fileName.replace(/\.ts$/, '');
        const relativePath = posix.relative(posix.dirname(fileName), targetFile);
        const path = relativePath.startsWith('../') ? relativePath : `./${relativePath}`;

        imports.push({ alias, group: owner.group, name: owner.name, path, wrapper });
      }

      function resolveImport(name: ValueScopeName): Code | undefined {
        const binding = name.toString();
        const isWrapper = name.prefix === 'root' || name.prefix === 'wrapper';
        const ref: unknown = name.value?.ref;
        const target = isWrapper
          ? ref instanceof SchemaEnv && ref.validateName?.toString()
          : binding;
        const owner = target ? claim(target) : undefined;

        if (typeof owner === 'string') {
          const validate = new Name(owner);

          return isWrapper
            ? _`const ${name} = {validate: ${validate}};`
            : _`const ${name} = ${validate};`;
        }

        if (!owner) {
          return undefined;
        }

        if (isWrapper) {
          importFrom(owner, `${binding}Validator`, binding);
        }
        else {
          importFrom(owner, binding);
        }

        return nil;
      }

      const delegates: string[] = [];
      const ownEntries: [string, string][] = [];

      function registerEntry(entry: [string, string]): void {
        const [validator] = entry;
        const owner = claim(validator);

        if (!owner) {
          ownEntries.push(entry);

          return;
        }

        if (typeof owner === 'string') {
          delegates.push(delegate(validator, owner));

          return;
        }

        const alias = `${validator}Shared`;

        importFrom(owner, alias);
        delegates.push(delegate(validator, alias));
      }

      Object.entries(entries).forEach((entry) => registerEntry(entry));

      function emit(): string {
        return ownEntries.length
          ? standaloneCode(compiler, Object.fromEntries(ownEntries))
          : '';
      }

      // Standalone emission resolves each scoped validator here. Returning an
      // empty fragment leaves its original call sites bound to the ESM import.
      compiler.scope.scopeCode = function (values, used, resolve) {
        return scopeCode.call(this, values, used, (name) => (
          resolveImport(name) ?? resolve?.(name)
        ));
      };

      try {
        return { code: [emit(), ...delegates].join('\n'), exports, imports };
      }
      finally {
        compiler.scope.scopeCode = scopeCode;
      }
    },
  };
}

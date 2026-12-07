import type Ajv from 'ajv';
import { type Code, nil, type ValueScopeName } from 'ajv/dist/compile/codegen/index.js';
import { SchemaEnv } from 'ajv/dist/compile/index.js';
import standaloneCode from 'ajv/dist/standalone/index.js';
import { posix } from 'pathe';

import type { GuardGroup } from './create-guard-file';

export interface ValidatorImport {
  alias: string;
  group: GuardGroup;
  name: string;
  path: string;
  wrapper?: string;
}

export function createValidatorModuleLinker(): {
  process(code: string, environment?: SchemaEnv): string;
  register(validator: string, name: string, group: GuardGroup): void;
  render(compiler: Ajv, entries: Record<string, string>, fileName: string): {
    code: string; imports: ValidatorImport[];
  };
} {
  const environments = new Map<string, SchemaEnv>();

  const guardsBySchema = new Map<SchemaEnv['schema'], {
    name: string; environment: SchemaEnv; group: GuardGroup;
  }[]>();

  return {
    process(code: string, environment?: SchemaEnv): string {
      if (environment?.validateName) {
        environments.set(environment.validateName.toString(), environment);
      }

      return code;
    },

    register(validator: string, name: string, group: GuardGroup): void {
      const environment = environments.get(validator);

      if (!environment || typeof environment.schema === 'boolean') {
        return;
      }

      const guards = guardsBySchema.get(environment.schema) ?? [];

      guards.push({ name, environment, group });
      guardsBySchema.set(environment.schema, guards);
    },

    render(compiler: Ajv, entries: Record<string, string>, fileName: string) {
      const imports: ValidatorImport[] = [];
      const scopeCode = compiler.scope.scopeCode;

      function resolveImport(name: ValueScopeName): Code | undefined {
        const binding = name.toString();
        const isWrapper = name.prefix === 'root' || name.prefix === 'wrapper';
        const ref: unknown = name.value?.ref;
        const targetName = isWrapper
          ? ref instanceof SchemaEnv && ref.validateName?.toString()
          : binding;
        const environment = targetName ? environments.get(targetName) : undefined;

        if (!environment) {
          return;
        }

        const target = guardsBySchema.get(environment.schema)?.find((guard) => (
          guard.environment.root === environment.root
          && guard.environment.baseId === environment.baseId
          && guard.environment.schemaPath === environment.schemaPath
        ));

        if (!target || target.group.fileName === fileName) {
          return;
        }

        const targetFile = target.group.fileName.replace(/\.ts$/, '');
        const relativePath = posix.relative(posix.dirname(fileName), targetFile);
        const path = relativePath.startsWith('../') ? relativePath : './' + relativePath;

        imports.push({
          alias: isWrapper ? binding + 'Validator' : binding,
          group: target.group,
          name: target.name,
          path,
          wrapper: isWrapper ? binding : undefined,
        });

        return nil;
      }

      // Standalone emission resolves each scoped validator here. Returning an
      // empty fragment leaves its original call sites bound to the ESM import.
      compiler.scope.scopeCode = function (values, used, resolve) {
        return scopeCode.call(this, values, used, (name) => (
          resolveImport(name) ?? resolve?.(name)
        ));
      };

      try {
        return { code: standaloneCode(compiler, entries), imports };
      }
      finally {
        compiler.scope.scopeCode = scopeCode;
      }
    },
  };
}

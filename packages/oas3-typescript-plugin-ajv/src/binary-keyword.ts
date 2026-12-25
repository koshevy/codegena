import type Ajv from 'ajv';
import type { AnySchema, KeywordCxt } from 'ajv';
import { _ } from 'ajv/dist/compile/codegen/index.js';

function mapBinaryString(_key: string, value: unknown): unknown {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return value;
  }

  const isBinaryString = 'type' in value && value.type === 'string'
    && 'format' in value && value.format === 'binary';

  if (!isBinaryString) {
    return value;
  }

  const { type, format, ...rest } = value;

  return { ...rest, binary: true };
}

/**
 * The TypeScript visitor types `format: binary` strings as `Blob`. AJV would
 * check them as strings, so these schemas use the `binary` keyword instead.
 */
export function replaceBinaryStrings<T extends AnySchema>(schema: T): T {
  // The reviver visits nested values first, so every subschema is replaced.
  return JSON.parse(JSON.stringify(schema), mapBinaryString) as T;
}

export function addBinaryKeyword(compiler: Ajv): void {
  compiler.addKeyword({
    keyword: 'binary',
    schemaType: 'boolean',
    error: { message: 'must be a Blob' },
    // Emitted as code, so standalone guards keep working under a strict CSP.
    code(context: KeywordCxt) {
      const { data } = context;

      context.fail(_`!(typeof Blob == "function" && ${data} instanceof Blob)`);
    },
  });
}

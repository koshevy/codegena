export interface CliOptions {
  plugins?: string;
  silent: boolean;
}

export const schemaArgumentDescription = [
  'File path or HTTP(S) URL to a JSON Schema or OpenAPI specification',
  '(.json, .jsonc, .yaml, .yml).',
  'Omit it to read JSONC from stdin',
].join(' ');

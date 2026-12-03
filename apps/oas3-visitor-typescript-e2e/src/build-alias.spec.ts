import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { basename, resolve } from 'node:path';

const dist = resolve(__dirname, '../../../dist');

interface BuiltManifest {
  name: string;
  version: string;
  exports: Record<string, unknown>;
  bin: Record<string, string>;
}

const readManifest = (directory: string): BuiltManifest => JSON.parse(
  readFileSync(resolve(directory, 'package.json'), 'utf8'),
);

describe.each(['@codegena/oapi3ts', 'oapi3codegen'])('built alias %s', (alias) => {
  it('exposes the library and CLI under the alias', () => {
    const command = basename(alias);
    const cwd = resolve(dist, command);
    const canonical = readManifest(resolve(dist, 'oas3-visitor-typescript'));
    const manifest = readManifest(cwd);

    expect(manifest.name).toBe(alias);
    expect(manifest.version).toBe(canonical.version);
    expect(manifest.exports).toEqual(canonical.exports);
    expect(Object.keys(manifest.bin)).toEqual([command]);

    const options = { cwd, encoding: 'utf8' } as const;
    const help = execFileSync(
      process.execPath, [manifest.bin[command], '--help'], options,
    );

    expect(help).toContain(`${command} <command> [options]`);

    const probe = `import { jsonSchemaToTypescript } from '${alias}';
      import { createRequire } from 'node:module';
      const commonJs = createRequire(import.meta.url)('${alias}');
      console.log(typeof jsonSchemaToTypescript,
        typeof commonJs.jsonSchemaToTypescript);`;

    const exports = execFileSync(
      process.execPath, ['--input-type=module', '--eval', probe], options,
    );
    const declaration = readFileSync(resolve(cwd, 'cli/convert-schema.d.ts'), 'utf8');

    expect(exports.trim()).toBe('function function');
    expect(declaration).toContain(`from '${alias}'`);
  });
});

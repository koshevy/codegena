import { execFileSync } from 'node:child_process';
import {
  mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';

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

const canonical = readManifest(resolve(dist, 'oas3-typescript'));

const packageNames = [
  '@codegena/oas3-typescript',
  '@codegena/oapi3ts',
  'oapi3codegen',
  'oas3ts',
];

describe.each(packageNames)('built package %s', (packageName) => {
  it('exposes the library and CLI under the package name', () => {
    const command = basename(packageName);
    const cwd = resolve(dist, command);
    const manifest = readManifest(cwd);

    expect(manifest.name).toBe(packageName);
    expect(manifest.version).toBe(canonical.version);
    expect(manifest.exports).toEqual(canonical.exports);
    expect(manifest.bin).toEqual({
      [command]: './cli.esm.js',
      oas3ts: './cli.esm.js',
      oapi3ts: './cli.esm.js',
    });

    const options = { cwd, encoding: 'utf8' } as const;
    const help = execFileSync(
      process.execPath, [manifest.bin[command], '--help'], options,
    );

    expect(help).toContain(`${command} <command> [options]`);

    const probe = `import { jsonSchemaToTypescript } from '${packageName}';
      import { createRequire } from 'node:module';
      const commonJs = createRequire(import.meta.url)('${packageName}');
      console.log(typeof jsonSchemaToTypescript,
        typeof commonJs.jsonSchemaToTypescript);`;

    const exports = execFileSync(
      process.execPath, ['--input-type=module', '--eval', probe], options,
    );

    expect(exports.trim()).toBe('function function');
  });

  it('type-checks a consumer of the library', () => {
    const project = mkdtempSync(join(tmpdir(), 'oas3ts-alias-consumer-'));

    try {
      const installed = join(project, 'node_modules', packageName);

      mkdirSync(dirname(installed), { recursive: true });
      symlinkSync(resolve(dist, basename(packageName)), installed, 'junction');

      const source = join(project, 'consumer.mts');

      writeFileSync(source, `import {
        jsonSchemaToTypescript, type JsonSchemaToTypescriptProps,
      } from '${packageName}';
      declare const options: JsonSchemaToTypescriptProps;
      void jsonSchemaToTypescript(options);`);

      execFileSync(process.execPath, [
        require.resolve('typescript/bin/tsc'), '--noEmit', '--strict',
        '--skipLibCheck', '--module', 'ESNext', '--moduleResolution', 'Bundler', source,
      ], { cwd: project });
    }
    finally {
      rmSync(project, { recursive: true, force: true });
    }
  });
});

import type { UltimateParserVisitor } from '@codegena/oas3-core/ultimate-parser';
import { resolve } from 'import-meta-resolve';
import { isAbsolute, join, resolve as resolvePath } from 'node:path';
import { pathToFileURL } from 'node:url';

const visitorMethods = [
  'createFallbackType', 'getProgrammingLanguageInfo',
  'renderTransitiveNodeWithoutImports',
  'renderTransitiveNodeImports', 'groupInSeparatedFiles', 'groupInSingleFile',
] as const satisfies readonly (keyof UltimateParserVisitor)[];

function isVisitor(value: unknown): value is UltimateParserVisitor {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const isImplementsVisitor = visitorMethods.every((method) => (
    typeof Reflect.get(value, method) === 'function'
  ));

  return isImplementsVisitor
    && ['prepareToRender', 'setPrimaryGroups'].every((method) => {
      const hook: unknown = Reflect.get(value, method);

      return hook === undefined || typeof hook === 'function';
    });
}

function instantiateVisitor(Visitor: unknown, sourceLocation?: string): unknown {
  if (typeof Visitor !== 'function') {
    throw new TypeError('Expected a default class export');
  }

  return Reflect.construct(Visitor, [{ sourceLocation }]);
}

async function loadVisitor(
  name: string, parent: string, sourceLocation?: string,
): Promise<UltimateParserVisitor> {
  const message = 'Cannot load visitor plugin "' + name + '"';
  let visitor: unknown;

  try {
    const plugin = await import(resolvePlugin(name, parent));
    const Visitor: unknown = plugin.default;

    visitor = instantiateVisitor(Visitor, sourceLocation);
  }
  catch (cause) {
    throw new Error(message + ': ' + String(cause), { cause });
  }

  if (!isVisitor(visitor)) {
    throw new TypeError(message + ': Expected an UltimateParserVisitor');
  }

  return visitor;
}

function isLocalPath(name: string): boolean {
  return /^\.\.?(?:[/\\]|$)/.test(name) || isAbsolute(name);
}

function resolvePlugin(name: string, parent: string): string {
  return isLocalPath(name)
    ? pathToFileURL(resolvePath(process.cwd(), name)).href
    : resolve(name, parent);
}

export async function loadVisitorPlugins(
  plugins?: string, sourceLocation?: string,
): Promise<UltimateParserVisitor[]> {
  if (plugins === undefined) {
    return [];
  }

  const parent = pathToFileURL(join(process.cwd(), 'package.json')).href;
  const packages = plugins.split(',').map((name) => name.trim());
  const invalidPackage = packages.find((name) => (
    !isLocalPath(name)
    && !/^(?:@[\w.-]+\/)?[\w-][\w.-]*(?:\/[\w-][\w.-]*)*$/.test(name)
  ));

  if (invalidPackage !== undefined) {
    throw new Error(
      `Invalid npm package entrypoint or file path in --plugins: "${invalidPackage}"`,
    );
  }

  return Promise.all(packages.map((name) => loadVisitor(name, parent, sourceLocation)));
}

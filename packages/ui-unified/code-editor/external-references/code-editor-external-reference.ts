import type { ExternalRelationType } from '../../icons/external-relation-type-icon';

const npmPackageSpecifier = /^(@[\w-][\w.-]*\/[\w-][\w.-]*|[\w-][\w.-]*)(?:\/|$)/;

/**
 * A module specifier attached to a TypeScript statement in a generated editor.
 */
export interface CodeEditorExternalReference {
  line: number;
  moduleSpecifier: string;
  relationType: ExternalRelationType;
}

export function getNpmPackageName(moduleSpecifier: string): string | undefined {
  return npmPackageSpecifier.exec(moduleSpecifier)?.[1];
}

export function isRelativeModuleSpecifier(moduleSpecifier: string): boolean {
  return moduleSpecifier === '.' || moduleSpecifier === '..'
    || moduleSpecifier.startsWith('./') || moduleSpecifier.startsWith('../');
}

import { createContext } from 'react';

export interface FileReferenceResolutionOptions {
  directoryEntryName: string;
  extensionAliases: ReadonlyMap<string, readonly string[]>;
  extensions: readonly string[];
}

const typescriptExtensions = ['.ts', '.tsx', '.d.ts'] as const;
const [typescriptExtension, tsxExtension, declarationExtension] = typescriptExtensions;
const esmExtension = '.mts';
const commonJsExtension = '.cts';

export const defaultFileReferenceResolution: FileReferenceResolutionOptions = {
  directoryEntryName: 'index',
  extensionAliases: new Map<string, readonly string[]>([
    ['.cjs', [commonJsExtension, '.d.cts']],
    ['.js', typescriptExtensions],
    ['.jsx', [tsxExtension, typescriptExtension, declarationExtension]],
    ['.mjs', [esmExtension, '.d.mts']],
  ]),
  extensions: [...typescriptExtensions, esmExtension, commonJsExtension],
};

export const FileReferenceResolutionContext = createContext(
  defaultFileReferenceResolution,
);

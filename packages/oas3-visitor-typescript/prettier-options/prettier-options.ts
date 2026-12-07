import type { Options as PrettierOptions } from 'prettier';
import * as prettierPluginEstree from 'prettier/plugins/estree';
import * as prettierPluginMarkdown from 'prettier/plugins/markdown';
import * as prettierPluginTypescript from 'prettier/plugins/typescript';

type GeneratedCodeFormatOptions = PrettierOptions & {
  jsdocCapitalizeDescription: boolean;
  jsdocCommentLineStrategy: 'multiline';
  jsdocLineWrappingStyle: 'greedy';
  jsdocPrintWidth: number;
  printWidth: number;
  tsdoc: boolean;
};

export async function getPrettierOptions(): Promise<GeneratedCodeFormatOptions> {
  const jsdocPlugin = await import('prettier-plugin-jsdoc');

  return {
    arrowParens: 'always',
    bracketSpacing: true,
    endOfLine: 'lf',
    jsdocCapitalizeDescription: false,
    jsdocCommentLineStrategy: 'multiline',
    jsdocLineWrappingStyle: 'greedy',
    jsdocPrintWidth: 80,
    parser: 'typescript',
    printWidth: 90,
    quoteProps: 'consistent',
    semi: true,
    singleQuote: true,
    proseWrap: 'always',
    tabWidth: 2,
    trailingComma: 'all',
    tsdoc: true,
    useTabs: false,
    plugins: [
      prettierPluginTypescript,
      prettierPluginEstree,
      prettierPluginMarkdown,
      { ...jsdocPlugin, defaultOptions: { ...jsdocPlugin.defaultOptions } },
    ],
  };
}

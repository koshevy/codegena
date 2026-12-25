import { parse } from '@babel/parser';

import type { CodeEditorExternalReference } from './code-editor-external-reference';

export interface LocatedExternalReference extends CodeEditorExternalReference {
  column: number;
}

type Statement = ReturnType<typeof parse>['program']['body'][number];

function mapStatementToExternalReference(
  statement: Statement,
): LocatedExternalReference[] {
  const location = statement.loc?.start;

  if (!location) {
    return [];
  }

  const { column, line } = location;

  switch (statement.type) {
    case 'ImportDeclaration':
      return [{
        column,
        line,
        moduleSpecifier: statement.source.value,
        relationType: 'import',
      }];
    case 'ExportNamedDeclaration':
    case 'ExportAllDeclaration':
      return statement.source
        ? [{
            column,
            line,
            moduleSpecifier: statement.source.value,
            relationType: 'export',
          }]
        : [];
    case 'TSImportEqualsDeclaration':
      return statement.moduleReference.type === 'TSExternalModuleReference'
        ? [{
            column,
            line,
            moduleSpecifier: statement.moduleReference.expression.value,
            relationType: statement.isExport ? 'export' : 'import',
          }]
        : [];
    default:
      return [];
  }
}

export function readExternalReferences(source: string): LocatedExternalReference[] {
  try {
    const { program } = parse(source, {
      errorRecovery: true,
      plugins: ['typescript'],
      sourceType: 'module',
    });

    return program.body.flatMap((statement) => mapStatementToExternalReference(
      statement,
    ));
  }
  catch {
    // A malformed file remains readable even when its module syntax cannot be parsed.
    return [];
  }
}

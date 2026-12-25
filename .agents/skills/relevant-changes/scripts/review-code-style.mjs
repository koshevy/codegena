import { Linter } from 'eslint';
import { extname } from 'node:path';
import typescriptEslint from 'typescript-eslint';

import { styledRootDeclarations } from './styled-root-declarations.mjs';

const sourceExtensions = ['.js', '.jsx', '.cjs', '.mjs', '.ts', '.tsx', '.cts', '.mts'];

export function isReviewableSourceFile(fileName) {
  return sourceExtensions.includes(extname(fileName));
}

function hasBlankLineBetween(sourceCode, previous, next) {
  const linesBetween = sourceCode.lines.slice(
    previous.loc.end.line,
    next.loc.start.line - 1,
  );

  return linesBetween.some((line) => !line.trim());
}

function hasSeparator(sourceCode, previous, next) {
  if (!hasBlankLineBetween(sourceCode, previous, next)) {
    return false;
  }

  const between = sourceCode.getTokensBetween(previous, next, { includeComments: true });
  const boundaries = [previous, ...between, next];

  return boundaries.slice(1).some((token, index) => (
    hasBlankLineBetween(sourceCode, boundaries[index], token)
  ));
}

function visitAdjacentStatements(visit) {
  function visitStatements(statements) {
    statements.slice(1).forEach((statement, index) => {
      visit(statements[index], statement);
    });
  }

  return {
    Program: ({ body }) => visitStatements(body),
    BlockStatement: ({ body }) => visitStatements(body),
    StaticBlock: ({ body }) => visitStatements(body),
    SwitchCase: ({ consequent }) => visitStatements(consequent),
    TSModuleBlock: ({ body }) => visitStatements(body),
  };
}

const ifElseSpacing = {
  meta: {
    messages: { blankLine: 'Keep if, else if, and else branches together (rule 20).' },
  },
  create(context) {
    const { sourceCode } = context;

    return {
      IfStatement(node) {
        const { alternate, consequent } = node;

        if (!alternate) {
          return;
        }

        if (hasSeparator(sourceCode, consequent, alternate)) {
          context.report({ node: alternate, messageId: 'blankLine' });
        }
      },
    };
  },
};

const statementSpacing = {
  meta: {
    messages: {
      independentIf: 'Leave a blank line between independent if statements (rule 20).',
      beforeReturn: 'Leave a blank line before this return (rule 20).',
    },
  },
  create(context) {
    return visitAdjacentStatements((previous, current) => {
      if (hasSeparator(context.sourceCode, previous, current)) {
        return;
      }

      if (current.type === 'ReturnStatement') {
        context.report({ node: current, messageId: 'beforeReturn' });

        return;
      }

      if (previous.type === 'IfStatement' && current.type === 'IfStatement') {
        context.report({ node: current, messageId: 'independentIf' });
      }
    });
  },
};

function getVariableDeclaration(statement) {
  const node = statement.type === 'ExportNamedDeclaration'
    ? statement.declaration
    : statement;

  return node?.type === 'VariableDeclaration' ? node : undefined;
}

function usesPreviousBinding(variables, current) {
  return variables.some(({ references }) => references.some((reference) => {
    const [start, end] = reference.identifier.range;

    return reference.isRead() && start >= current.range[0] && end <= current.range[1];
  }));
}

function isMultiline(node) {
  return node.loc.start.line !== node.loc.end.line;
}

const declarationSpacing = {
  meta: {
    messages: {
      independent: 'Review spacing between these independent declarations (rule 25).',
    },
  },
  create(context) {
    const { sourceCode } = context;

    return visitAdjacentStatements((previousStatement, currentStatement) => {
      const previous = getVariableDeclaration(previousStatement);
      const current = getVariableDeclaration(currentStatement);

      if (!previous || !current) {
        return;
      }

      const hasMultilineDeclaration = isMultiline(previous) || isMultiline(current);

      if (!hasMultilineDeclaration
        || hasSeparator(sourceCode, previousStatement, currentStatement)
      ) {
        return;
      }

      const previousBindings = sourceCode.getDeclaredVariables(previous);

      if (!usesPreviousBinding(previousBindings, current)) {
        context.report({ node: currentStatement, messageId: 'independent' });
      }
    });
  },
};

const jsxPropLayout = {
  meta: {
    messages: {
      lines: 'Put JSX props and the closing bracket on separate lines (rule 52).',
    },
  },
  create(context) {
    return {
      JSXOpeningElement(node) {
        const { attributes } = node;
        const [firstAttribute] = attributes;

        if (!firstAttribute) {
          return;
        }

        const hasLongProp = firstAttribute.range[1] - firstAttribute.range[0] > 32;

        if (!hasLongProp && attributes.length === 1) {
          return;
        }

        const opening = node.typeArguments ?? node.name;

        const propsShareLines = attributes.some((attribute, index) => {
          const previous = attributes[index - 1] ?? opening;

          return attribute.loc.start.line <= previous.loc.end.line;
        });

        const closing = context.sourceCode.getLastToken(node);
        const lastAttribute = attributes.at(-1);

        if (propsShareLines || closing.loc.start.line <= lastAttribute.loc.end.line) {
          context.report({ node, messageId: 'lines' });
        }
      },
    };
  },
};

const linter = new Linter();

const config = [{
  files: [isReviewableSourceFile],
  languageOptions: { parser: typescriptEslint.parser },
  plugins: {
    review: {
      rules: {
        'if-else-spacing': ifElseSpacing,
        'statement-spacing': statementSpacing,
        'declaration-spacing': declarationSpacing,
        'jsx-prop-layout': jsxPropLayout,
        'styled-root-declarations': styledRootDeclarations,
      },
    },
  },
  rules: {
    'review/if-else-spacing': 'error',
    'review/statement-spacing': 'error',
    'review/declaration-spacing': 'warn',
    'review/jsx-prop-layout': 'error',
    'review/styled-root-declarations': 'error',
  },
}];

export function reviewCodeStyle(fileName, source) {
  return linter.verify(source, config, { filename: fileName, allowInlineConfig: false });
}

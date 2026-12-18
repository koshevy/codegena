import { parse as parseStyledCss } from 'postcss-styled-syntax';

const namedStyledModules = new Set([
  '@mui/material',
  '@mui/material/styles',
  '@mui/system',
]);

const defaultStyledModules = new Set([
  '@emotion/styled',
  '@mui/material/styles/styled',
  '@mui/styled-engine',
  '@mui/system/styled',
]);

const groupingAtRules = new Set([
  'container',
  'document',
  'layer',
  'media',
  'scope',
  'starting-style',
  'supports',
]);

const functionTypes = new Set([
  'ArrowFunctionExpression',
  'FunctionExpression',
  'FunctionDeclaration',
]);

const typeWrappers = new Set([
  'TSAsExpression',
  'TSNonNullExpression',
  'TSSatisfiesExpression',
  'TSTypeAssertion',
]);

const styleValueTypes = new Set([
  'ConditionalExpression',
  'LogicalExpression',
  'TemplateLiteral',
  ...typeWrappers,
]);

const styledPrefix = 'styled(Box)';

function getDefinition(sourceCode, identifier) {
  let scope = sourceCode.getScope(identifier);

  while (scope) {
    const variable = scope.set.get(identifier.name);

    if (variable) {
      return variable.defs[0];
    }

    scope = scope.upper;
  }
}

function isStyledFactory(sourceCode, node) {
  if (node.type === 'MemberExpression' && !node.computed
    && node.property.name === 'styled' && node.object.type === 'Identifier'
  ) {
    const namespace = getDefinition(sourceCode, node.object);

    return namespace?.node.type === 'ImportNamespaceSpecifier'
      && namedStyledModules.has(namespace.parent.source.value);
  }

  if (node.type !== 'Identifier') {
    return false;
  }

  const definition = getDefinition(sourceCode, node);

  if (definition?.type !== 'ImportBinding') {
    return false;
  }

  const { node: specifier, parent } = definition;
  const moduleName = parent.source.value;

  if (specifier.type === 'ImportDefaultSpecifier') {
    return defaultStyledModules.has(moduleName);
  }

  return specifier.type === 'ImportSpecifier'
    && (specifier.imported.name ?? specifier.imported.value) === 'styled'
    && namedStyledModules.has(moduleName);
}

function isStyledTarget(sourceCode, node) {
  if (node.type === 'CallExpression') {
    return isStyledFactory(sourceCode, node.callee);
  }

  return node.type === 'MemberExpression' && isStyledFactory(sourceCode, node.object);
}

function parseTemplate(sourceCode, template, fileName) {
  // Give the shared parser a recognized tag, including for callbacks it cannot extract.
  const wrapped = styledPrefix + sourceCode.getText(template);

  try {
    return parseStyledCss(wrapped, { from: fileName }).nodes[0];
  }
  catch (error) {
    // Stylelint owns CSS syntax diagnostics.
    if (error?.name !== 'CssSyntaxError') {
      throw error;
    }
  }
}

function visitRootDeclarations(container, visit) {
  container.nodes?.forEach((node) => {
    if (node.type === 'decl') {
      visit(node);
    }
    else if (node.type === 'atrule' && groupingAtRules.has(node.name.toLowerCase())) {
      visitRootDeclarations(node, visit);
    }
  });
}

export const styledRootDeclarations = {
  meta: {
    messages: {
      root: 'Put styled root declarations inside an explicit & block (rule 56).',
    },
  },
  create(context) {
    const { sourceCode } = context;

    function checkValue(value) {
      if (value?.type === 'ConditionalExpression') {
        checkValue(value.consequent);
        checkValue(value.alternate);

        return;
      }

      if (value?.type === 'LogicalExpression') {
        if (value.operator !== '&&') {
          checkValue(value.left);
        }

        checkValue(value.right);

        return;
      }

      if (typeWrappers.has(value?.type)) {
        checkValue(value.expression);

        return;
      }

      if (value?.type !== 'TemplateLiteral') {
        return;
      }

      const root = parseTemplate(sourceCode, value, context.filename);

      if (!root) {
        return;
      }

      const templateStart = value.range[0] - styledPrefix.length;

      visitRootDeclarations(root, (declaration) => {
        const loc = sourceCode.getLocFromIndex(
          templateStart + declaration.source.start.offset,
        );

        context.report({ node: value, loc, messageId: 'root' });
      });
    }

    return {
      TaggedTemplateExpression(node) {
        if (isStyledTarget(sourceCode, node.tag)) {
          checkValue(node.quasi);
        }
      },
      CallExpression(node) {
        if (!isStyledTarget(sourceCode, node.callee)) {
          return;
        }

        node.arguments.forEach((argument) => {
          const value = argument.type === 'ArrowFunctionExpression'
            ? argument.body
            : argument;

          checkValue(value);
        });
      },
      ReturnStatement(node) {
        if (!styleValueTypes.has(node.argument?.type)) {
          return;
        }

        const callback = sourceCode.getAncestors(node).findLast((parent) => (
          functionTypes.has(parent.type)
        ));
        const call = callback?.parent;

        if (call?.type === 'CallExpression' && call.arguments.includes(callback)
          && isStyledTarget(sourceCode, call.callee)
        ) {
          checkValue(node.argument);
        }
      },
    };
  },
};

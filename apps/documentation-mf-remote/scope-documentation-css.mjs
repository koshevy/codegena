import selectorParser from 'postcss-selector-parser';

import { documentationRootClassName } from './documentation-root-class.mjs';

const scopeDocumentSelectors = selectorParser((selectors) => {
  selectors.walkTags((node) => {
    if (node.value === 'html') {
      node.replaceWith(selectorParser.pseudo({ value: ':scope' }));
    }
  });

  selectors.walkPseudos((node) => {
    if (node.value === ':root') {
      node.value = ':scope';
    }
  });
});

function scopeDocumentRule(rule) {
  if (rule.selector.includes('html') || rule.selector.includes(':root')) {
    // Inside @scope, target the document root explicitly with :scope.
    rule.selector = scopeDocumentSelectors.processSync(rule.selector);
  }
}

function removeSvarCdnFonts(root) {
  root.walkAtRules('font-face', (rule) => {
    const file = rule.source?.input.file ?? '';
    const isSvarStylesheet = /[/\\]node_modules[/\\]@svar-ui[/\\]/.test(file);

    if (!isSvarStylesheet) {
      return;
    }

    const usesCdn = rule.nodes?.some((node) => (
      node.type === 'decl'
      && node.prop === 'src'
      && node.value.includes('https://cdn.svar.dev/fonts/')
    ));

    if (usesCdn) {
      rule.remove();
    }
  });
}

/**
 * Keep loaded documentation CSS inactive after the host leaves docs or blog.
 * Imports and named assets remain global; visual rules follow the owned wrapper.
 */
function wrapDocumentationCss(root, { AtRule }) {
  const source = root.source?.input.file ?? '';
  const scrollbarCss = /[/\\]overlayscrollbars[/\\]styles[/\\]overlayscrollbars\.css$/;

  if (scrollbarCss.test(source)) {
    return;
  }

  const scope = new AtRule({
    name: 'scope',
    // An attribute selector stays global when css-loader processes CSS Modules.
    params: `(html:has([class~="${documentationRootClassName}"]))`,
  });

  removeSvarCdnFonts(root);
  root.walkRules(scopeDocumentRule);

  root.each((node) => {
    const isGlobalAsset = node.type === 'atrule'
      && ['charset', 'import', 'font-face', 'keyframes', '-webkit-keyframes']
        .includes(node.name);

    if (!isGlobalAsset) {
      scope.append(node);
    }
  });

  if (scope.nodes?.length) {
    root.append(scope);
  }
}

export const scopeDocumentationCss = {
  postcssPlugin: 'codegena-documentation-scope',
  Once: wrapDocumentationCss,
};

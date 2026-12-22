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

// The roadmap uses local fonts. SVAR's CDN faces would trigger requests
// outside the site's font policy even though the theme supplies its own fonts.
function removeSvarCdnFonts(root) {
  const svarFontSource = /(?:^|,)\s*url\(\s*["']?https:\/\/cdn\.svar\.dev\/fonts\//i;

  root.walkAtRules('font-face', (rule) => {
    const file = rule.source?.input.file ?? '';
    const isSvarStylesheet = /[/\\]node_modules[/\\]@svar-ui[/\\]/.test(file);

    if (!isSvarStylesheet) {
      return;
    }

    const usesCdn = rule.nodes?.some((node) => (
      node.type === 'decl'
      && node.prop === 'src'
      && svarFontSource.test(node.value)
    ));

    if (usesCdn) {
      rule.remove();
    }
  });
}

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

/**
 * The federation host keeps the Docs stylesheet after navigation. Scope its
 * selectors to documents with a mounted Docs view so global rules such as
 * `pre` and `a` stop styling Landing and Playground when Docs unmounts.
 * Imports, local fonts, keyframes and the shared scrollbar styles stay global.
 */
export const scopeDocumentationCss = {
  postcssPlugin: 'codegena-documentation-scope',
  Once: wrapDocumentationCss,
};

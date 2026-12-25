import { applySavedTheme } from '@codegena/ui-theme/theme-mode';

function startPreloading(): void {
  const script = document.currentScript;
  const shouldPreload = script instanceof HTMLScriptElement
    && script.dataset['preload'] !== undefined;

  if (!shouldPreload) {
    return;
  }

  const assetsUrl = new URL('.', script.src);

  document.body.classList.add('GlobalCSS__preloading');
  window.addEventListener('error', ({ target }) => {
    const isDocumentationScript = target instanceof HTMLScriptElement
      && target.src.startsWith(assetsUrl.href);

    if (isDocumentationScript) {
      document.body.classList.remove('GlobalCSS__preloading');
    }
  }, true);
}

function applyDocumentData(): void {
  const prefix = 'docusaurus-data-';
  const parameters = new URLSearchParams(window.location.search);

  for (const [key, value] of parameters) {
    if (/^docusaurus-data-[\w-]+$/.test(key)) {
      document.documentElement.setAttribute(`data-${key.slice(prefix.length)}`, value);
    }
  }
}

function restoreMobileArticleHeading(): void {
  const [navigation] = performance.getEntriesByType('navigation');

  if (!window.location.hash || !(navigation instanceof PerformanceNavigationTiming)
    || navigation.type !== 'reload') {
    return;
  }

  // Reload collapses the mobile contents list. The browser restores its old
  // scroll offset after pageshow, so align the heading on the next frame.
  window.addEventListener('pageshow', () => {
    requestAnimationFrame(() => {
      if (document.querySelector('.theme-doc-toc-mobile')?.checkVisibility()) {
        document.querySelector('article .anchor:target')?.scrollIntoView();
      }
    });
  }, { once: true });
}

applyDocumentData();
applySavedTheme();
startPreloading();
restoreMobileArticleHeading();

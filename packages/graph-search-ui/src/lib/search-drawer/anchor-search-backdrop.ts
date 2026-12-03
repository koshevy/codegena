export function anchorSearchBackdrop(
  element: HTMLDivElement | null,
): (() => void) | void {
  const viewport = window.visualViewport;
  const usesTouchSafari = CSS.supports('-webkit-touch-callout', 'none')
    && window.matchMedia('(hover: none) and (pointer: coarse)').matches;

  const drawer = element?.querySelector<HTMLElement>('.MuiDrawer-paper');

  if (!element || !drawer || !viewport || !usesTouchSafari) return;

  const alignBackdrop = (): void => {
    element.style.setProperty('--search-overlay-top', `${window.scrollY}px`);
  };

  const alignSearch = (): void => {
    const { height, offsetTop } = viewport;
    const isKeyboardOpen = document.documentElement.clientHeight - height > 100;

    alignBackdrop();
    element.style.setProperty('--search-viewport-top', `${offsetTop}px`);
    element.style.setProperty('--search-viewport-height', `${height}px`);
    element.toggleAttribute('data-search-keyboard', isKeyboardOpen);
  };

  const measureDrawer = (): void => {
    element.style.setProperty('--search-drawer-height', `${drawer.offsetHeight}px`);
  };
  const observer = new ResizeObserver(measureDrawer);
  const connection = new AbortController();
  const viewportEvents = ['resize', 'scroll'];

  alignSearch();
  measureDrawer();
  observer.observe(drawer);

  // Safari can scroll the document independently of the visual viewport on focus.
  // eslint-disable-next-line unicorn/prefer-observer-apis
  window.addEventListener('scroll', alignBackdrop, {
    passive: true,
    signal: connection.signal,
  });

  for (const event of viewportEvents) {
    viewport.addEventListener(event, alignSearch, { signal: connection.signal });
  }

  return () => {
    connection.abort();
    observer.disconnect();
  };
}

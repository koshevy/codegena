import { createElement, type ReactElement } from 'react';

export interface LandingPreview {
  renderedSections: ReactElement;
  renderedFooter: ReactElement;
}

export type PreviewBlock = 'sections' | 'footer';

export function renderPreviewBlock(
  block: PreviewBlock,
  content: ReactElement,
): ReactElement {
  return createElement('div', { 'data-landing-preview': block }, content);
}

export async function readLandingPreview(root: HTMLElement): Promise<LandingPreview> {
  // Only hydration needs DOMPurify. Keep it out of client-only page startup.
  const { readPreviewBlock } = await import('./read-preview-block');

  return {
    renderedSections: readPreviewBlock(root, 'sections'),
    renderedFooter: readPreviewBlock(root, 'footer'),
  };
}

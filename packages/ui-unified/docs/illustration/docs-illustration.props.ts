import type { CSSProperties, ReactNode } from 'react';

export interface DocsIllustrationItem {
  alt: string;
  description?: ReactNode;
  src: string;
}

export interface DocsIllustrationProps {
  ariaLabel: string;
  items: readonly [DocsIllustrationItem, ...DocsIllustrationItem[]];
  /**
   * Radius of the fullscreen image. Numeric values are pixels.
   * A rounded image fits the available space up to its native size.
   */
  overlayBorderRadius?: CSSProperties['borderRadius'];
}

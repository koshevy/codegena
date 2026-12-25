import type { ReactNode } from 'react';

export interface DocsFaqEntry {
  /**
   * Stable, URL-safe fragment identifier, unique across the page.
   */
  anchor?: string;
  answer: ReactNode;
  /**
   * The visible question. It must be unique within one list.
   */
  question: string;
}

export interface DocsFaqProps {
  items: readonly [DocsFaqEntry, ...DocsFaqEntry[]];
}

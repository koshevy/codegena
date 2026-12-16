import type { ReactNode } from 'react';

export interface DocsFaqEntry {
  answer: ReactNode;
  /**
   * The visible question. It must be unique within one list.
   */
  question: string;
}

export interface DocsFaqProps {
  items: readonly [DocsFaqEntry, ...DocsFaqEntry[]];
}

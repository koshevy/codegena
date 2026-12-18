import type { PropSidebarItem } from '@docusaurus/plugin-content-docs';
import { useDocsSidebar } from '@docusaurus/plugin-content-docs/client';
import type { ReactElement, ReactNode } from 'react';

import { wordmarkRows } from '../cli-examples';
import { isPlannedStatus } from '../roadmap-status';
import { DocsHomeCard } from './docs-home-card';
import { DocsCardGridStyles, docsHomeClasses, DocsHomeStyles } from './docs-home.styles';

type CardItem = Extract<PropSidebarItem, { type: 'category' | 'link' }>;

export interface DocsHomeProps {
  /**
   * The welcome text under the title.
   */
  children: ReactNode;
}

// The Guide is where most readers start, so it comes first.
const leadingSectionLabel = 'Guide';

const blockRunPattern = /(█+)/u;

function renderWordmarkRow(row: string, rowIndex: number): ReactElement {
  const renderedRuns = row.split(blockRunPattern).map((run, runIndex) => (
    <span
      className={run.startsWith('█') ? docsHomeClasses.wordmarkBlock : undefined}
      // Runs of a fixed row never change order, so their position is a stable key.
      // eslint-disable-next-line react/no-array-index-key
      key={runIndex}
    >
      {run}
    </span>
  ));

  return (
    <span key={rowIndex}>
      {renderedRuns}
      {'\n'}
    </span>
  );
}

function compareSections(left: PropSidebarItem, right: PropSidebarItem): number {
  const isLeftLeading = left.type === 'category' && left.label === leadingSectionLabel;
  const isRightLeading = right.type === 'category' && right.label === leadingSectionLabel;

  return Number(isRightLeading) - Number(isLeftLeading);
}

function isCardItem(item: PropSidebarItem): item is CardItem {
  return item.type !== 'html' && !isPlannedStatus(item.customProps?.['status']);
}

function renderSection(section: PropSidebarItem): ReactElement | null {
  if (section.type !== 'category') {
    return null;
  }

  const renderedCards = section.items.filter(isCardItem).map((item) => (
    <DocsHomeCard
      item={item}
      key={item.label}
    />
  ));

  return (
    <section
      className={docsHomeClasses.section}
      key={section.label}
    >
      <h2>{section.label}</h2>
      <DocsCardGridStyles>{renderedCards}</DocsCardGridStyles>
    </section>
  );
}

/**
 * The docs home: the CLI wordmark, a welcome and an index of the sidebar.
 */
export function DocsHome({ children }: DocsHomeProps): ReactElement {
  const sections = useDocsSidebar()?.items ?? [];
  const renderedSections = sections
    .toSorted(compareSections)
    .map((section) => renderSection(section));

  const renderedWordmark = wordmarkRows.map((row, index) => (
    renderWordmarkRow(row, index)
  ));

  return (
    <DocsHomeStyles>
      <header className={docsHomeClasses.hero}>
        <pre
          aria-label="Codegena"
          className={docsHomeClasses.wordmark}
          role="img"
        >
          {renderedWordmark}
        </pre>
        <h1
          className={docsHomeClasses.title}
        >
          <span
            className={docsHomeClasses.titleBrand}
          >
            {'Codegena '}
          </span>
          Documentation
        </h1>
        <div className={docsHomeClasses.lead}>{children}</div>
      </header>
      {renderedSections}
    </DocsHomeStyles>
  );
}

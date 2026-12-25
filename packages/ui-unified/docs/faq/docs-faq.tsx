import type { ReactElement } from 'react';

import { DocsFaqItem } from './docs-faq-item';
import type { DocsFaqProps } from './docs-faq.props';
import { DocsFaqStyles } from './docs-faq.styles';
import { useFaqExpansion } from './use-faq-expansion';

/**
 * A list of questions that expand to show their answers.
 * Several answers can stay open at once.
 */
export function DocsFaq({ items }: DocsFaqProps): ReactElement {
  const {
    expanded,
    setQuestionExpanded,
    watchPermalinks,
  } = useFaqExpansion();

  return (
    <DocsFaqStyles ref={watchPermalinks}>
      {items.map(({ anchor, answer, question }) => (
        <DocsFaqItem
          anchor={anchor}
          answer={answer}
          expanded={expanded[anchor ?? question] === true}
          key={anchor ?? question}
          onExpand={setQuestionExpanded}
          question={question}
        />
      ))}
    </DocsFaqStyles>
  );
}

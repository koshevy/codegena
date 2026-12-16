import type { ReactElement } from 'react';

import { DocsFaqItem } from './docs-faq-item';
import type { DocsFaqProps } from './docs-faq.props';
import { DocsFaqStyles } from './docs-faq.styles';

/**
 * A list of questions that expand to show their answers.
 * Several answers can stay open at once.
 */
export function DocsFaq({ items }: DocsFaqProps): ReactElement {
  return (
    <DocsFaqStyles>
      {items.map(({ answer, question }) => (
        <DocsFaqItem
          answer={answer}
          key={question}
          question={question}
        />
      ))}
    </DocsFaqStyles>
  );
}

import AccordionSummary, {
  type AccordionSummaryProps,
} from '@mui/material/AccordionSummary';
import { ChevronRight } from 'lucide-react';
import type { ReactElement } from 'react';

import { docsFaqItemClasses } from './docs-faq-item.styles';

/**
 * MUI names the answer region from the `id` and `aria-controls` props of
 * the first accordion child, so callers have to set both of them here.
 */
export interface DocsFaqQuestionProps extends
  Required<Pick<AccordionSummaryProps, 'aria-controls' | 'id'>> {
  question: string;
}

export function DocsFaqQuestion({
  'aria-controls': ariaControls,
  id,
  question,
}: DocsFaqQuestionProps): ReactElement {
  const renderedExpandIcon = (
    <ChevronRight
      aria-hidden
      size="1rem"
    />
  );

  return (
    <h3
      aria-label={question}
      className={docsFaqItemClasses.heading}
    >
      <noscript>{question}</noscript>
      <AccordionSummary
        aria-controls={ariaControls}
        expandIcon={renderedExpandIcon}
        id={id}
      >
        {question}
      </AccordionSummary>
    </h3>
  );
}

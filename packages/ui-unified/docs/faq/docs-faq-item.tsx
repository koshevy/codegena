import AccordionDetails from '@mui/material/AccordionDetails';
import { type ReactElement, useId } from 'react';

import { DocsFaqItemStyles } from './docs-faq-item.styles';
import { DocsFaqQuestion } from './docs-faq-question';
import type { DocsFaqEntry } from './docs-faq.props';

export function DocsFaqItem({ answer, question }: DocsFaqEntry): ReactElement {
  const id = useId();

  return (
    <DocsFaqItemStyles
      disableGutters
      elevation={0}
      square
    >
      <DocsFaqQuestion
        aria-controls={`${id}-answer`}
        id={`${id}-question`}
        question={question}
      />
      <AccordionDetails>{answer}</AccordionDetails>
    </DocsFaqItemStyles>
  );
}

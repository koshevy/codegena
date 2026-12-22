import AccordionDetails from '@mui/material/AccordionDetails';
import { Link2 } from 'lucide-react';
import { type ReactElement, useCallback, useId } from 'react';

import { docsFaqItemClasses, DocsFaqItemStyles } from './docs-faq-item.styles';
import { DocsFaqQuestion } from './docs-faq-question';
import type { DocsFaqEntry } from './docs-faq.props';

interface DocsFaqItemProps extends DocsFaqEntry {
  expanded: boolean;
  onExpand: (key: string, isExpanded: boolean) => void;
}

export function DocsFaqItem({
  anchor,
  answer,
  expanded,
  onExpand,
  question,
}: DocsFaqItemProps): ReactElement {
  const id = useId();

  const handleChange = useCallback(() => {
    onExpand(anchor ?? question, !expanded);
  }, [
    anchor,
    expanded,
    onExpand,
    question,
  ]);

  const renderedPermalink = anchor && (
    <a
      aria-label={`Permalink to ${question}`}
      className={docsFaqItemClasses.permalink}
      href={`#${encodeURIComponent(anchor)}`}
      title="Permalink to this question"
    >
      <Link2
        aria-hidden
        size="1rem"
      />
    </a>
  );

  return (
    <DocsFaqItemStyles
      disableGutters
      elevation={0}
      expanded={expanded}
      id={anchor}
      onChange={handleChange}
      square
    >
      <DocsFaqQuestion
        aria-controls={`${id}-answer`}
        id={`${id}-question`}
        question={question}
      />
      <AccordionDetails>
        {renderedPermalink}
        {answer}
      </AccordionDetails>
    </DocsFaqItemStyles>
  );
}

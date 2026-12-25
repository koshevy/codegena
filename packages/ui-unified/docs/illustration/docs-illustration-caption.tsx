import IconButton from '@mui/material/IconButton';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { type MouseEvent, type ReactElement, useCallback } from 'react';

import {
  docsIllustrationCaptionClasses,
  DocsIllustrationCaptionStyles,
} from './docs-illustration-caption.styles';
import type { DocsIllustrationProps } from './docs-illustration.props';

interface DocsIllustrationCaptionProps extends DocsIllustrationProps {
  onSelect: (index: number) => void;
  selectedIndex: number;
}

export function DocsIllustrationCaption({
  ariaLabel,
  items,
  onSelect,
  selectedIndex,
}: DocsIllustrationCaptionProps): ReactElement | null {
  const { description } = items[selectedIndex];
  const { length } = items;
  const hasNavigation = length > 1;
  const hasDescription = description !== undefined && description !== null;

  const handleSelect = useCallback((event: MouseEvent<HTMLButtonElement>): void => {
    onSelect(Number(event.currentTarget.value));
  }, [onSelect]);

  if (!hasNavigation && !hasDescription) {
    return null;
  }

  const previousLabel = `Previous illustration in ${ariaLabel}`;
  const nextLabel = `Next illustration in ${ariaLabel}`;
  const navigationLabel = `${ariaLabel} navigation`;
  const renderedNavigation = hasNavigation && (
    <div
      aria-label={navigationLabel}
      className={docsIllustrationCaptionClasses.navigation}
      role="group"
    >
      <IconButton
        aria-label={previousLabel}
        onClick={handleSelect}
        size="small"
        value={(selectedIndex + length - 1) % length}
      >
        <ChevronLeft
          aria-hidden
          size={16}
        />
      </IconButton>
      {items.map(({ alt, src }, index) => {
        const label = `Show illustration: ${alt}`;

        return (
          <IconButton
            aria-current={index === selectedIndex ? 'true' : undefined}
            aria-label={label}
            className={docsIllustrationCaptionClasses.dot}
            key={src}
            onClick={handleSelect}
            size="small"
            value={index}
          />
        );
      })}
      <IconButton
        aria-label={nextLabel}
        onClick={handleSelect}
        size="small"
        value={(selectedIndex + 1) % length}
      >
        <ChevronRight
          aria-hidden
          size={16}
        />
      </IconButton>
    </div>
  );

  const renderedDescription = hasDescription && (
    <div aria-live="polite">{description}</div>
  );

  return (
    <DocsIllustrationCaptionStyles>
      {renderedNavigation}
      {renderedDescription}
    </DocsIllustrationCaptionStyles>
  );
}

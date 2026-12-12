import ButtonBase from '@mui/material/ButtonBase';
import IconButton from '@mui/material/IconButton';
import Paper from '@mui/material/Paper';
import { X } from 'lucide-react';
import { type ReactElement, useCallback, useState } from 'react';

import { DocsIllustrationCaption } from './docs-illustration-caption';
import type { DocsIllustrationProps } from './docs-illustration.props';
import {
  docsIllustrationClasses,
  DocsIllustrationDialogStyles,
  DocsIllustrationStyles,
} from './docs-illustration.styles';

/**
 * Displays captioned article illustrations with a fullscreen viewer.
 */
export function DocsIllustration({
  ariaLabel,
  items,
  overlayBorderRadius,
}: DocsIllustrationProps): ReactElement {
  const [requestedIndex, setRequestedIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const selectedIndex = Math.min(requestedIndex, items.length - 1);
  const { alt, src } = items[selectedIndex];

  const openFullscreen = useCallback((): void => setIsFullscreen(true), []);
  const closeFullscreen = useCallback((): void => setIsFullscreen(false), []);

  const openLabel = `Open in fullscreen: ${alt}`;
  const closeLabel = `Close ${ariaLabel} fullscreen`;
  const renderedCaption = (
    <DocsIllustrationCaption
      ariaLabel={ariaLabel}
      items={items}
      onSelect={setRequestedIndex}
      selectedIndex={selectedIndex}
    />
  );

  return (
    <DocsIllustrationStyles component="figure">
      <Paper
        className={docsIllustrationClasses.frame}
        variant="outlined"
      >
        <ButtonBase
          aria-haspopup="dialog"
          aria-label={openLabel}
          className={docsIllustrationClasses.preview}
          onClick={openFullscreen}
        >
          <img
            alt={alt}
            loading="lazy"
            src={src}
          />
        </ButtonBase>
      </Paper>
      {renderedCaption}

      <DocsIllustrationDialogStyles
        fullScreen
        PaperProps={{ 'aria-label': ariaLabel, 'aria-modal': true }}
        onClose={closeFullscreen}
        open={isFullscreen}
      >
        <IconButton
          aria-label={closeLabel}
          autoFocus
          className={docsIllustrationClasses.close}
          onClick={closeFullscreen}
        >
          <X aria-hidden />
        </IconButton>

        <figure
          className={docsIllustrationClasses.fullscreen}
          data-image-fit={overlayBorderRadius === undefined ? undefined : 'intrinsic'}
        >
          <img
            alt={alt}
            src={src}
            style={{ borderRadius: overlayBorderRadius }}
          />
          {renderedCaption}
        </figure>
      </DocsIllustrationDialogStyles>
    </DocsIllustrationStyles>
  );
}

import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import type { ReactElement } from 'react';

import { PlaygroundConversionMark } from './playground-conversion-mark';
import { PlaygroundConversionMessages } from './playground-conversion-messages';
import {
  playgroundConvertingPlaceholderClasses,
  PlaygroundConvertingPlaceholderStyles,
} from './playground-converting-placeholder.styles';

export function PlaygroundConvertingPlaceholder(): ReactElement {
  const isMobile = useMediaQuery('(max-width: 700px)');

  const renderedSpinner = (
    <CircularProgress
      className={playgroundConvertingPlaceholderClasses.progress}
      size={48}
      thickness={2.5}
    />
  );
  const renderedDesktopStatus = (
    <Typography variant="body2">
      Specification is converting
    </Typography>
  );

  const renderedArtwork = isMobile ? <PlaygroundConversionMark /> : renderedSpinner;
  const renderedStatus = isMobile
    ? <PlaygroundConversionMessages />
    : renderedDesktopStatus;

  return (
    <PlaygroundConvertingPlaceholderStyles
      aria-label="Specification is converting"
      role="status"
    >
      <Box
        aria-hidden
        className={playgroundConvertingPlaceholderClasses.artwork}
      >
        {renderedArtwork}
      </Box>
      {renderedStatus}
    </PlaygroundConvertingPlaceholderStyles>
  );
}

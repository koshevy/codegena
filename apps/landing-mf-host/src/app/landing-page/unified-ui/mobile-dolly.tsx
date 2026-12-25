import { styled, useTheme } from '@mui/material/styles';
import { motion } from 'motion/react';
import type { ReactElement } from 'react';
import { createPortal } from 'react-dom';

import { safariToolbarBleed } from '../feature-story';

export interface MobileDollyStart {
  bounds: DOMRect;
  color: string;
}

interface MobileDollyProps {
  onComplete: () => void;
  reducedMotion: boolean;
  start: MobileDollyStart;
}

// language=postcss
const MobileDollyStyles = styled(motion.div)(({ theme }) => `
  height: 100lvh;
  inset: 0 0 auto;
  position: fixed;
  touch-action: none;
  z-index: ${theme.zIndex.modal - 1};

  @supports (-webkit-touch-callout: none) and (animation-timeline: view()) {
    height: calc(100dvh + ${safariToolbarBleed});
  }
`);

/** Expands the selected button from its actual viewport position. */
export function MobileDolly({
  onComplete,
  reducedMotion,
  start,
}: MobileDollyProps): ReactElement {
  const theme = useTheme();
  const { bottom, left, right, top } = start.bounds;
  const inset = 'var(--dolly-inset)';

  return createPortal(
    <MobileDollyStyles
      animate={{ '--dolly-inset': 0, 'backgroundColor': theme.palette.background.paper }}
      aria-hidden
      data-testid="mobile-playground-dolly"
      initial={{ '--dolly-inset': 1, 'backgroundColor': start.color }}
      onAnimationComplete={onComplete}
      style={{
        clipPath: `inset(
          calc(${inset} * ${top}px)
          calc(${inset} * (100% - ${right}px))
          calc(${inset} * (100% - ${bottom}px))
          calc(${inset} * ${left}px) round calc(${inset} * 4px)
        )`,
      }}
      transition={{ duration: reducedMotion ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }}
    />,
    document.body,
  );
}

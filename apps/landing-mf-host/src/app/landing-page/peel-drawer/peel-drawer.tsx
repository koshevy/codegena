import useMediaQuery from '@mui/material/useMediaQuery';
import type { ReactElement, RefObject } from 'react';

import {
  peelDrawerClasses,
  PeelDrawerStyles,
} from './peel-drawer.styles';

interface PeelDrawerProps {
  ariaLabel: string;
  contentRef: (element: HTMLDivElement | null) => void;
  documentTop: number | undefined;
  fitHeight?: number;
  onClose: () => void;
  onExited: () => void;
  open: boolean;
  previewAnchorRef: RefObject<HTMLSpanElement | null>;
}

function clearPeelTransitionState(paper: HTMLElement): void {
  delete paper.dataset['transitionState'];
}

function markPeelEntered(paper: HTMLElement): void {
  paper.dataset['transitionState'] = 'entered';
}

/**
 * Shows a mobile illustration above the page in its expanded state.
 */
export function PeelDrawer({
  ariaLabel,
  contentRef,
  documentTop,
  fitHeight,
  onClose,
  onExited,
  open,
  previewAnchorRef,
}: PeelDrawerProps): ReactElement {
  const shouldReduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const transitionDuration = shouldReduceMotion ? 0 : { enter: 260, exit: 220 };

  return (
    <PeelDrawerStyles
      anchor="bottom"
      data-peel-drawer
      ModalProps={{
        closeAfterTransition: true,
        disableAutoFocus: true,
        disableRestoreFocus: true,
        onTransitionExited: onExited,
      }}
      onClose={onClose}
      open={open}
      PaperProps={{
        'aria-label': ariaLabel,
        'aria-modal': true,
        'role': 'dialog',
      }}
      SlideProps={{
        // The bottom of this zero-height anchor is the preview's top edge.
        container: () => previewAnchorRef.current ?? document.documentElement,
        onEnter: clearPeelTransitionState,
        onEntered: markPeelEntered,
        onExit: clearPeelTransitionState,
      }}
      slotProps={{
        backdrop: {
          onTouchMove: onClose,
          onWheel: onClose,
        },
      }}
      sx={{
        '--landing-peel-document-top': `${documentTop ?? 0}px`,
        '--landing-peel-fit-height': fitHeight === undefined
          ? '100dvh'
          : `${fitHeight}px`,
      }}
      transitionDuration={transitionDuration}
    >
      <div
        className={peelDrawerClasses.content}
        ref={contentRef}
      />
    </PeelDrawerStyles>
  );
}

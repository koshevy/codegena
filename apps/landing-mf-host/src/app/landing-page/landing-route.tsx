import GlobalStyles from '@mui/material/GlobalStyles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { ReactLenis } from 'lenis/react';
import { MotionConfig } from 'motion/react';
import { type ComponentProps, type ReactElement, useMemo } from 'react';

import { LandingPage } from './landing-page';

export function LandingRoute(props: ComponentProps<typeof LandingPage>): ReactElement {
  const hasFinePointer = useMediaQuery('(hover: hover) and (pointer: fine)', {
    noSsr: true,
  });
  const scrollOptions = useMemo(() => ({
    anchors: true,
    autoRaf: true,
    // Preserve button and anchor animations while Safari handles finger scrolling.
    eventsTarget: hasFinePointer ? undefined : globalThis.document?.createElement('div'),
  }), [hasFinePointer]);

  return (
    <MotionConfig reducedMotion="user">
      <GlobalStyles styles={{ html: { scrollbarWidth: 'none' } }} />
      <ReactLenis
        options={scrollOptions}
        root
      >
        <LandingPage {...props} />
      </ReactLenis>
    </MotionConfig>
  );
}

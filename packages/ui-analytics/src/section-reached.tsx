import {
  type CSSProperties,
  type ReactElement,
  useContext,
  useEffect,
  useRef,
} from 'react';

import type { SectionReachedProps } from './section-reached.props';
import { SectionTrackingContext } from './section-tracking-context';

const markerStyle: CSSProperties = {
  position: 'absolute',
  width: 0,
  height: 0,
};

export function SectionReached({ sectionName }: SectionReachedProps): ReactElement {
  const trackSectionView = useContext(SectionTrackingContext);
  const markerRef = useRef<HTMLDivElement>(null);
  const hasTracked = useRef(false);

  useEffect(() => {
    const marker = markerRef.current;

    if (!trackSectionView || !marker || hasTracked.current) {
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      if (hasTracked.current || entries.every((entry) => !entry.isIntersecting)) {
        return;
      }

      hasTracked.current = true;
      observer.disconnect();
      trackSectionView(sectionName);
    });

    observer.observe(marker);

    return () => observer.disconnect();
  }, [
    trackSectionView,
    sectionName,
  ]);

  return (
    <div
      aria-hidden
      ref={markerRef}
      style={markerStyle}
    />
  );
}

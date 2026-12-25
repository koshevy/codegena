import { lazy, type ReactElement, Suspense, useEffect, useState } from 'react';

import { PreloaderLine } from './preloader.styles';

const SlowConnectionWarning = lazy(async () => {
  const { SlowConnectionWarning: Warning } = await import('./slow-connection-warning');

  return { default: Warning };
});

export function Preloader(): ReactElement {
  const [showsSlowConnection, setShowsSlowConnection] = useState(false);

  useEffect(() => {
    const warningTimeout = setTimeout(() => setShowsSlowConnection(true), 2000);

    return () => clearTimeout(warningTimeout);
  }, []);

  const renderedWarning = showsSlowConnection && (
    <Suspense fallback={null}>
      <SlowConnectionWarning />
    </Suspense>
  );

  return (
    <>
      <PreloaderLine
        aria-label="Loading landing content"
        color="info"
      />
      {renderedWarning}
    </>
  );
}

import { type ReactElement, useEffect, useState } from 'react';

import { waitForAcceptAll } from '../use-consent';
import type { AnalyticsConfig, AnalyticsProviderProps } from './analytics-provider.props';
import { startErrorReporting } from './error-reporting';
import { startSectionTracking, type TrackSectionView } from './section-tracking';
import { SectionTrackingContext } from './section-tracking-context';

interface ReadySectionTracking {
  config: AnalyticsConfig;
  trackSectionView: TrackSectionView;
}

async function enableAnalytics(
  config: AnalyticsConfig,
  abortController: AbortController,
  onSectionTrackingReady: (sectionTracking: ReadySectionTracking) => void,
): Promise<void> {
  const { signal: abortSignal } = abortController;

  try {
    await waitForAcceptAll(abortController);
  }
  catch (error) {
    if (!abortSignal.aborted) {
      console.error('Could not read analytics consent.', error);
    }

    return;
  }

  if (abortSignal.aborted) {
    return;
  }

  if (config.errorReportingDsn) {
    void startErrorReporting(config.errorReportingDsn, abortSignal);
  }

  if (config.sectionTrackingId) {
    const trackSectionView = await startSectionTracking(
      config.sectionTrackingId,
      abortSignal,
    );

    if (trackSectionView && !abortSignal.aborted) {
      onSectionTrackingReady({ config, trackSectionView });
    }
  }
}

export function AnalyticsProvider({
  children,
  config,
}: AnalyticsProviderProps): ReactElement {
  const [sectionTracking, setSectionTracking] = useState<ReadySectionTracking>();

  useEffect(() => {
    if (!config || (!config.errorReportingDsn && !config.sectionTrackingId)) {
      return;
    }

    const abortController = new AbortController();

    void enableAnalytics(config, abortController, setSectionTracking);

    return () => abortController.abort();
  }, [config]);

  const trackSectionView = sectionTracking?.config === config
    ? sectionTracking?.trackSectionView ?? null
    : null;

  return (
    <SectionTrackingContext value={trackSectionView}>
      {children}
    </SectionTrackingContext>
  );
}

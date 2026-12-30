import { getCookieConsent } from '../use-consent';

export type TrackSectionView = (sectionName: string) => void;

const googleTagUrl = 'https://www.googletagmanager.com/gtag/js';

function hasAnalyticsConsent(abortSignal: AbortSignal): boolean {
  return !abortSignal.aborted && getCookieConsent() === 'acceptAll';
}

async function initializeSectionTracking(
  measurementId: string,
  abortSignal: AbortSignal,
): Promise<TrackSectionView | null> {
  const { ReactGAImplementation } = await import('react-ga4');

  if (!hasAnalyticsConsent(abortSignal)) {
    return null;
  }

  if (!/^G-[A-Z0-9]+$/.test(measurementId)) {
    throw new Error('Section tracking requires a GA4 measurement ID.');
  }

  const analyticsClient = new ReactGAImplementation();
  const disableTrackingKey = `ga-disable-${measurementId}`;

  Reflect.set(window, disableTrackingKey, false);
  analyticsClient.initialize(measurementId, {
    gtagUrl: googleTagUrl,
    gtagOptions: {
      'allow_google_signals': false,
      'allow_ad_personalization_signals': false,
      'send_page_view': false,
    },
  });

  const googleTagScript = document.querySelector(
    `script[src="${googleTagUrl}?id=${measurementId}"]`,
  );

  abortSignal.addEventListener('abort', () => {
    Reflect.set(window, disableTrackingKey, true);
    googleTagScript?.remove();
  }, { once: true });

  return (sectionName) => {
    if (hasAnalyticsConsent(abortSignal)) {
      analyticsClient.gtag('event', 'section_view', {
        'section_name': sectionName,
        'page_path': window.location.pathname,
      });
    }
  };
}

export async function startSectionTracking(
  measurementId: string,
  abortSignal: AbortSignal,
): Promise<TrackSectionView | null> {
  try {
    return await initializeSectionTracking(measurementId, abortSignal);
  }
  catch (error) {
    if (!abortSignal.aborted) {
      console.error('Could not start section tracking.', error);
    }

    return null;
  }
}

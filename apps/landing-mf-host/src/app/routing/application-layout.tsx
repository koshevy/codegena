import { useBundleWarmup } from '@codegena/pwa/bundle-warmup';
import type { BundleWarmupGroups } from '@codegena/pwa/bundle-warmup-config';
import { setPreloadingStateOff } from '@codegena/ui-theme';
import {
  lazy,
  type ReactElement,
  Suspense,
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import {
  type Location,
  matchPath,
  Outlet,
  ScrollRestoration,
  useLocation,
  useNavigation,
} from 'react-router-dom';

import { CookieNoticeSlot } from './application-layout.styles';
import {
  hasSavedScrollPositions,
  scrollRestorationStorageKey,
} from './landing-scroll-position';
import { NavigationCancelStyles, NavigationPending } from './navigation-pending.styles';
import { useCancelNavigation } from './use-cancel-navigation';
import type { LandingPageOutletContext } from '../landing-page';
import { getPlaygroundLabel } from '../playground-examples';

export interface ApplicationLayoutProps extends BundleWarmupGroups<
  'landing' | 'playground' | 'other',
  'landingCompletelyLoaded'
> {
  appBuildId: string;
  hasStaticDocs?: boolean;
  underConstructionDisclamerText?: string;
}

function placePendingSurface(element: HTMLElement | null): void {
  element?.style.setProperty('--pending-page-top', `${window.scrollY}px`);
}

const PlaygroundConvertingPlaceholder = lazy(async () => {
  const { PlaygroundConvertingPlaceholder: Placeholder } = await import(
    './playground-route-placeholder'
  );

  return { default: Placeholder };
});

const ApplicationCookieNotice = lazy(async () => {
  const { ApplicationCookieNotice: Notice } = await import('./application-cookie-notice');

  return { default: Notice };
});

function getScrollKey(location: Location): string {
  return location.pathname;
}

function getNavigationWarmupGroups(
  pathname: string,
  groups: ApplicationLayoutProps['warmAfterPaintedGroups'],
): readonly string[] {
  if (pathname === '/') {
    return groups.landing;
  }

  if (pathname.startsWith('/playground/')) {
    return groups.playground;
  }

  return groups.other;
}

export function ApplicationLayout({
  appBuildId,
  hasStaticDocs = false,
  warmAfterPaintedGroups,
  extrasGroups,
  underConstructionDisclamerText,
}: ApplicationLayoutProps): ReactElement {
  const cookieNoticeRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigation = useNavigation();
  const handleCancel = useCancelNavigation();
  const [haveLandingFeaturesLoaded, setHaveLandingFeaturesLoaded] = useState(false);

  const isLanding = location.pathname === '/';
  const isNavigationIdle = navigation.state === 'idle';

  const canWarmLandingExtras = isLanding
    && haveLandingFeaturesLoaded
    && isNavigationIdle;
  const currentExtrasTurn = canWarmLandingExtras ? 'landingCompletelyLoaded' : undefined;

  const navigationWarmupGroups = getNavigationWarmupGroups(
    location.pathname,
    warmAfterPaintedGroups,
  );

  const { hasPainted } = useBundleWarmup({
    warmAfterPaintedGroups: navigationWarmupGroups,
    extrasGroups,
    currentExtrasTurn,
  });

  // The first scroll needs the target and full document height to exist.
  const waitsForLandingFeatures = isLanding
    && !haveLandingFeaturesLoaded
    && (location.hash !== '' || hasSavedScrollPositions());

  const handleLandingFeaturesReady = useCallback((): void => {
    setHaveLandingFeaturesLoaded(true);
  }, []);

  const outletContext: LandingPageOutletContext = {
    appBuildId,
    cookieNoticeRef,
    hasPainted,
    hasStaticDocs,
    haveLandingFeaturesLoaded,
    onLandingFeaturesReady: handleLandingFeaturesReady,
  };

  const pathname = navigation.location?.pathname ?? '';
  const playground = matchPath('/playground/:specUrl?', pathname);
  const isLoadingPlayground = navigation.state === 'loading' && playground !== null;

  useLayoutEffect(setPreloadingStateOff, []);

  const renderedLoading = isLoadingPlayground && (
    <NavigationPending
      aria-label={getPlaygroundLabel(playground.params['specUrl'])}
      data-playground-pending
      data-playground-surface
      ref={placePendingSurface}
      role="dialog"
    >
      <Suspense fallback={null}>
        <PlaygroundConvertingPlaceholder />
      </Suspense>
      <NavigationCancelStyles onClick={handleCancel}>
        Cancel conversion
      </NavigationCancelStyles>
    </NavigationPending>
  );

  const renderedScrollRestoration = !waitsForLandingFeatures && (
    <ScrollRestoration
      getKey={getScrollKey}
      storageKey={scrollRestorationStorageKey}
    />
  );

  const renderedCookieNotice = hasPainted && (
    <Suspense fallback={null}>
      <ApplicationCookieNotice
        underConstructionDisclamerText={underConstructionDisclamerText}
      />
    </Suspense>
  );

  return (
    <>
      <CookieNoticeSlot
        data-lenis-prevent
        ref={cookieNoticeRef}
      >
        {renderedCookieNotice}
      </CookieNoticeSlot>
      {renderedScrollRestoration}
      <Outlet context={outletContext} />
      {renderedLoading}
    </>
  );
}

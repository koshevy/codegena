import type { BundleWarmupRuntime } from '@codegena/pwa/bundle-warmup-context';
import type { AnalyticsConfig } from '@codegena/ui-analytics';
import type { DevModeEnv } from '@codegena/util-dev-mode';

import bundleWarmupConfig, { csrExtrasGroups, ssrExtrasGroups } from '../bundle-warmup';

declare const CODEGENA_BUILD_ID: string;
declare const CODEGENA_SENTRY_DSN: string;
declare const CODEGENA_GA_MEASUREMENT_ID: string;

export const appBuildId = process.env['NODE_ENV'] === 'production'
  ? CODEGENA_BUILD_ID
  : `dev-${crypto.randomUUID()}`;

const searchParams = new URLSearchParams(window.location.search);

export const devModeEnv: DevModeEnv = {
  isDevMode: process.env['NODE_ENV'] !== 'production',
  // Enable deterministic behavior for predictable tests, including visual checks.
  isTestingMode: process.env['NODE_ENV'] === 'test'
    || searchParams.get('testingMode') === 'true',
};

export const analyticsConfig: AnalyticsConfig | undefined = devModeEnv.isTestingMode
  ? undefined
  : {
      errorReportingDsn: CODEGENA_SENTRY_DSN.trim() || undefined,
      sectionTrackingId: CODEGENA_GA_MEASUREMENT_ID.trim() || undefined,
    };

export const { warmAfterPaintedGroups } = bundleWarmupConfig.warmupGroups;

export { csrExtrasGroups, ssrExtrasGroups };

// The construction notice is off. Set a text here to show it again.
export const underConstructionDisclamerText: string | undefined = undefined;

// Replacing the development worker during startup can cancel pending Safari chunk loads.
export const bundleWarmupRuntime: BundleWarmupRuntime | null = devModeEnv.isDevMode
  ? null
  : {
      buildId: appBuildId,
      canWarmBundles: true,
      manifestPath: bundleWarmupConfig.manifestPath,
    };

import type { AnalyticsConfig } from '@codegena/ui-analytics';
import type { DevModeEnv } from '@codegena/util-dev-mode';

declare const CODEGENA_GA_MEASUREMENT_ID: string;

const searchParams = new URLSearchParams(
  typeof window === 'undefined' ? '' : window.location.search,
);

export const devModeEnv: DevModeEnv = {
  isDevMode: process.env['NODE_ENV'] !== 'production',
  // Enable deterministic behavior for predictable tests, including visual checks.
  isTestingMode: process.env['NODE_ENV'] === 'test'
    || searchParams.get('testingMode') === 'true',
};

export const analyticsConfig: AnalyticsConfig | undefined = devModeEnv.isTestingMode
  ? undefined
  : { sectionTrackingId: CODEGENA_GA_MEASUREMENT_ID.trim() || undefined };

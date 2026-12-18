import type { DevModeEnv } from '@codegena/util-dev-mode';

const searchParams = new URLSearchParams(
  typeof window === 'undefined' ? '' : window.location.search,
);

export const devModeEnv: DevModeEnv = {
  isDevMode: process.env['NODE_ENV'] !== 'production',
  // Enable deterministic behavior for predictable tests, including visual checks.
  isTestingMode: process.env['NODE_ENV'] === 'test'
    || searchParams.get('testingMode') === 'true',
};

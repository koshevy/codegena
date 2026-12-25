import type {
  BundleWarmupConfig,
  BundleWarmupExtrasGroups,
} from '@codegena/pwa/bundle-warmup-config';

import config from './bundle-warmup-config.json';

const bundleWarmupConfig: BundleWarmupConfig<
  keyof typeof config.warmupGroups.warmAfterPaintedGroups,
  keyof typeof config.warmupGroups.extrasGroups
> = config;

export const csrExtrasGroups: BundleWarmupExtrasGroups<'landingCompletelyLoaded'> = (
  bundleWarmupConfig.warmupGroups.extrasGroups
);
export const ssrExtrasGroups: BundleWarmupExtrasGroups<'landingCompletelyLoaded'> = {
  landingCompletelyLoaded: [
    'landing-startup',
    ...csrExtrasGroups.landingCompletelyLoaded,
  ],
};

export default bundleWarmupConfig;

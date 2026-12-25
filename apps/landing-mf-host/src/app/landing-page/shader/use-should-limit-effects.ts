import useMediaQuery from '@mui/material/useMediaQuery';

const mobileEffectsQuery = '(hover: none) and (pointer: coarse)';

/**
 * Uses lighter visuals on touch devices in either orientation.
 */
export function useShouldLimitEffects(): boolean {
  return useMediaQuery(mobileEffectsQuery, { noSsr: true });
}

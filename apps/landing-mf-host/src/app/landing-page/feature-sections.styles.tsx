import Box from '@mui/material/Box';
import { alpha, darken, emphasize, styled } from '@mui/material/styles';

import {
  featureStoryHeight,
  mobileFeatureStoryHeight,
  safariToolbarBleed,
} from './feature-story';
import { safariStatusBarBleed } from '../safari-insets';

export const featureSectionsClasses = {
  blobBackdrop: 'FeatureSections__blobBackdrop',
  bottomLine: 'FeatureSections__bottomLine',
  safariPin: 'FeatureSections__safariPin',
  stage: 'FeatureSections__stage',
} as const;

// language=postcss
export const FeatureSectionsStyles = styled(Box)(({ theme }) => {
  const mobileStoryShortening = (featureStoryHeight - mobileFeatureStoryHeight) * 100;
  const unifiedUiTextColor = darken(theme.palette.secondary.onLight, 0.3);
  const unifiedUiBackgroundColor = emphasize(unifiedUiTextColor, 0.9);
  const unifiedUiGradient = `linear-gradient(
    135deg,
    ${theme.palette.info.onLight},
    ${theme.palette.primary.onLight},
    ${theme.palette.secondary.onLight}
  )`;

  return `
  & {
    background: transparent;
    height: ${featureStoryHeight * 100}svh;
    margin-top: -112px;
    position: relative;
    z-index: 1;
  }

  .${featureSectionsClasses.stage} {
    background: ${theme.palette.background.paper};
    height: 100svh;
    isolation: isolate;
    min-height: 720px;
    /* Clip the dolly without letting focus scroll the sticky stage's contents. */
    overflow: clip;
    padding: clamp(8rem, 23vh, 15rem) clamp(1.25rem, 6vw, 8rem);
    position: sticky;
    top: 0;
    transform-origin: top center;
  }

  .${featureSectionsClasses.blobBackdrop} {
    background: ${unifiedUiGradient};
    border-radius: inherit;
    inset: 0 0 calc(0px - var(--feature-stage-bottom-bleed, 0px));
    pointer-events: none;
    position: absolute;
  }

  .${featureSectionsClasses.bottomLine} {
    bottom: 3rem;
    color: ${theme.palette.text.secondary};
    display: flex;
    font-family: monospace;
    font-size: 0.7rem;
    justify-content: flex-end;
    left: clamp(1.25rem, 6vw, 8rem);
    letter-spacing: 0.14em;
    pointer-events: none;
    position: absolute;
    right: clamp(1.25rem, 6vw, 8rem);
    z-index: 3;
  }

  .${featureSectionsClasses.bottomLine}[data-unified-ui='true'] {
    color: ${unifiedUiTextColor};
  }

  .${featureSectionsClasses.bottomLine}[data-unified-ui='true'] > span {
    background-color: ${alpha(unifiedUiBackgroundColor, 0.75)};
    padding: 0.25rem 0.4rem;
  }

  @supports (-webkit-touch-callout: none) and (animation-timeline: view()) {
    @media (hover: none) and (pointer: coarse) {
      & { background: ${theme.palette.background.paper}; }

      .${featureSectionsClasses.stage} {
        /* Extend the sticky box behind Safari's toolbar without moving its content. */
        background-clip: padding-box;
        --feature-stage-bottom-bleed: ${safariToolbarBleed};
        border-bottom: var(--feature-stage-bottom-bleed) solid transparent;
        height: calc(100lvh + var(--feature-stage-bottom-bleed));
        margin-bottom: calc(0px - var(--feature-stage-bottom-bleed));
      }

      .${featureSectionsClasses.stage}:has(> [data-illustration='unified']) {
        clip-path: border-box;
        overflow: visible;
      }

      @media (width <= 700px) {
        & { view-timeline-name: --feature-story-scroll; }

        /* Keep the native status-bar source full width as its contents narrow. */
        .${featureSectionsClasses.safariPin} {
          --feature-stage-pin-height: calc(100lvh + ${safariToolbarBleed});
          --feature-stage-top-bleed: 0px;

          height: calc(var(--feature-stage-pin-height) + var(--feature-stage-top-bleed));
          position: sticky;
          top: calc(0px - var(--feature-stage-top-bleed));
        }

        .${featureSectionsClasses.safariPin}:has(> [data-unified-ui-covered='true']) {
          --feature-stage-top-bleed: ${safariStatusBarBleed};
        }

        @supports (animation-range: contain 0% contain calc(100% - 1px)) {
          .${featureSectionsClasses.safariPin}:has(
            > [data-unified-ui-covered='true'],
            > .${featureSectionsClasses.stage} > :is(
              [data-illustration='code'], [data-illustration='terminal'],
              [data-illustration='foldering'], [data-illustration='search'],
              [data-illustration='ide']
            )
          ) {
            /* Preserve sticky travel while letting Safari paint behind its bars. */
            animation: followFeatureScroll linear both;
            animation-range: contain 0% contain
              calc(100% + 100dvh - var(--feature-stage-pin-height));
            animation-timeline: --feature-story-scroll;
            inset-inline: 0;
            position: absolute;
          }
        }

        .${featureSectionsClasses.safariPin} > .${featureSectionsClasses.stage} {
          border-top: var(--feature-stage-top-bleed) solid transparent;
          height: 100%;
          margin-bottom: 0;
          margin-inline: auto;
          position: relative;
          top: auto;
          transform: none !important;
          width: calc(100% * var(--feature-stage-scale, 1));
        }

        .${featureSectionsClasses.stage}:has(> :is([data-illustration='code'],
          [data-illustration='terminal'], [data-illustration='foldering'],
          [data-illustration='search'], [data-illustration='ide'])) {
          overflow: visible;
        }
      }
    }
  }

  @keyframes followFeatureScroll {
    from { top: calc(0px - var(--feature-stage-top-bleed)); }

    to {
      top: calc(100% - var(--feature-stage-pin-height) - var(--feature-stage-top-bleed));
    }
  }

  @media (max-width: 700px) {
    & {
      height: ${mobileFeatureStoryHeight * 100}svh;
      /* Keep the original pixel alignment of the sections below the story. */
      height: calc(
        ${featureStoryHeight * 100}svh - round(${mobileStoryShortening}svh, 1px)
      );
      margin-top: calc(-100px - max(0px, 54rem - 100svh));
    }

    .${featureSectionsClasses.bottomLine} {
      display: none;
    }

    .${featureSectionsClasses.stage} {
      min-height: 0;
      padding: 1.5rem 1.25rem 1rem;
    }
  }

  @media (width <= 700px), (hover: none) and (pointer: coarse) {
    .${featureSectionsClasses.stage}[data-unified-ui-covered='true'] {
      background: ${unifiedUiGradient} border-box;
    }
  }
  `;
});

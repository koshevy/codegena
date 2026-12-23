import { alpha, styled } from '@mui/material/styles';
import { motion } from 'motion/react';

export const featureIllustrationClasses = {
  scene: 'FeatureIllustration__scene',
} as const;

// language=postcss
export const FeatureIllustrationStyles = styled(motion.div)(({
  theme,
}) => `
  & {
    min-width: 0;
    position: absolute;
    right: clamp(1.25rem, 3vw, 3rem);
    top: 14%;
    width: min(52vw, 800px);
    z-index: 1;
  }

  &::before {
    background: radial-gradient(
      circle,
      ${alpha(theme.palette.info.main, 0.3)},
      ${alpha(theme.palette.secondary.main, 0.12)} 48%,
      transparent 72%
    );
    border-radius: 50%;
    content: '';
    filter: blur(30px);
    height: 125%;
    left: -10%;
    pointer-events: none;
    position: absolute;
    top: -10%;
    width: 125%;
  }

  &[data-illustration='unified'] {
    isolation: isolate;
  }

  &[data-illustration='unified'] > .${featureIllustrationClasses.scene} {
    position: relative;
    z-index: 1;
  }

  @supports (-webkit-touch-callout: none) and (animation-timeline: view()) {
    @media (width <= 700px) and (hover: none) and (pointer: coarse) {
      &:is([data-illustration='code'], [data-illustration='terminal'],
        [data-illustration='foldering']) {
        overflow: visible;
      }

      &:is([data-illustration='terminal'], [data-illustration='foldering']) {
        /* Extend the preview without moving its top as the toolbar collapses. */
        --landing-peel-bottom-bleed: max(4rem, env(safe-area-inset-bottom));
      }

      &:is([data-illustration='search'], [data-illustration='ide']) {
        --landing-orbit-bottom-bleed: var(--feature-stage-bottom-bleed);
      }

      &:is([data-illustration='search'], [data-illustration='ide'])::before {
        /* Keep the accelerated glow behind the illustration during toolbar changes. */
        will-change: filter;
        z-index: -1;
      }
    }
  }

  @media (max-width: 700px) {
    & {
      --landing-illustration-inline-padding: 1rem;
      --landing-peel-preview-shadow: 0 -0.25rem 1.5rem -0.25rem
        ${alpha(theme.palette.common.black, theme.palette.mode === 'dark' ? 0.18 : 0.08)};

      bottom: calc(0px - var(--landing-peel-bottom-bleed, 0px));
      height: 32svh;
      overflow: clip;
      padding-inline: var(--landing-illustration-inline-padding);
      right: 0;
      top: auto;
      width: 100%;
    }

    &[data-illustration='code'] {
      height: min(50svh, 23rem);
    }

    &[data-illustration='terminal'] {
      height: auto;
    }

    &[data-illustration='foldering'] {
      height: calc(42svh + var(--landing-peel-bottom-bleed, 0px));
    }

    &:is([data-illustration='search'], [data-illustration='ide']) {
      bottom: calc(0px - var(--landing-orbit-bottom-bleed, 0px));
      height: calc(58svh + var(--landing-orbit-bottom-bleed, 0px));
    }

    &[data-illustration='unified'] {
      bottom: 3rem;
      height: auto;
    }

    &[data-illustration='foldering'] > div {
      height: 100%;
    }

    &:is([data-illustration='search'], [data-illustration='ide']) > div {
      height: calc(100% - var(--landing-orbit-bottom-bleed, 0px));
    }
  }
`);

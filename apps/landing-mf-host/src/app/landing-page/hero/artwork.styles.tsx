import { alpha, styled } from '@mui/material/styles';
import { div as MotionDiv } from 'motion/react-m';

export const artworkClasses = {
  logo: 'Artwork__logo',
} as const;

// language=postcss
export const ArtworkStyles = styled(MotionDiv)(({ theme }) => `
  & {
    --hero-logo-width: min(40vw, 400px);
    --hero-logo-header-height: 76px;

    align-items: center;
    display: flex;
    height: min(25vw, 360px);
    justify-content: center;
    min-height: 220px;
    order: -1;
    position: relative;
    transform-origin: center top;
  }

  .${artworkClasses.logo} {
    display: block;
    filter: drop-shadow(0 0 55px ${alpha(theme.palette.secondary.main, 0.32)});
    height: 100%;
    max-height: 100%;
    max-width: var(--hero-logo-width);
    position: relative;
    width: var(--hero-logo-width);
  }

  @supports (bottom: anchor(--hero-copy top))
    and (height: anchor-size(--hero-logo-slot height)) {
    &[data-initial-logo] {
      anchor-name: --hero-logo-slot;
      position: static;
      width: var(--hero-logo-width);
    }

    &[data-initial-logo] .${artworkClasses.logo} {
      height: anchor-size(--hero-logo-slot height);
      inset: var(--hero-logo-header-height) 0 anchor(--hero-copy top);
      margin: auto;
      max-height: none;
      position: absolute;
    }
  }

  @media (max-width: 900px) {
    & {
      --hero-logo-width: min(58vw, 400px);
      --hero-logo-header-height: 68px;

      height: min(38vw, 330px);
      min-height: 210px;
    }
  }

  @media (max-height: 1000px) {
    & {
      height: 280px;
    }
  }

  @media (max-height: 800px) {
    & {
      height: 180px;
      min-height: 0;
    }
  }

  @media (max-width: 520px) {
    & {
      --hero-logo-width: 68vw;

      height: 50vw;
      min-height: 140px;
    }
  }

  @media (max-width: 520px) and (max-height: 700px) {
    & {
      height: 130px;
      min-height: 0;
    }
  }
`);

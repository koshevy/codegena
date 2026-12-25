import { fontFamilies } from '@codegena/ui-theme';
import Box from '@mui/material/Box';
import { styled } from '@mui/material/styles';

export const heroHeadingClasses = {
  accessible: 'HeroHeading__accessible',
  original: 'HeroHeading__original',
  root: 'Hero__heading',
} as const;

// language=postcss
export const HeroHeadingStyles = styled(Box)(({ theme }) => `
  & {
    color: ${theme.palette.text.primary};
    font-family: ${fontFamilies.display};
    font-size: clamp(1rem, 5.4vw, 4.5rem);
    font-weight: 600;
    letter-spacing: -0.075em;
    line-height: 1.2;
    margin: 0 0 0 calc(50% - 50vw);
    position: relative;
    width: 100vw;
  }

  .${heroHeadingClasses.accessible} {
    clip-path: inset(50%);
    height: 1px;
    overflow: hidden;
    position: absolute;
    white-space: nowrap;
    width: 1px;
  }

  .${heroHeadingClasses.original} {
    display: grid;
    margin: auto;
    max-width: 900px;
    row-gap: var(--hero-heading-line-gap, 0px);
  }

  @media (max-width: 700px) {
    & {
      --hero-heading-line-gap: 0.125em;

      font-size: 1.5rem;
    }
  }
`);

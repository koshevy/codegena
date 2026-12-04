import Box from '@mui/material/Box';
import { styled } from '@mui/material/styles';

// language=postcss
export const HeroPhraseLinesStyles = styled(Box)(`
  & {
    display: grid;
    /* Offscreen phrases must not expand the column used to center the headline. */
    grid-template-columns: minmax(0, 1fr);
    left: 0;
    position: absolute;
    row-gap: var(--hero-heading-line-gap, 0px);
    top: 0;
    width: 100%;
  }
`);

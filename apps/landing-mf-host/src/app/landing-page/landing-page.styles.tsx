import Box from '@mui/material/Box';
import { styled } from '@mui/material/styles';

// language=postcss
export const LandingPageStyles = styled(Box)(({ theme }) => `
  & {
    background: ${theme.palette.background.default};
    color: ${theme.palette.text.primary};
    min-height: 100vh;
    overflow: clip;
  }

  @supports (-webkit-touch-callout: none) {
    @media (hover: none) and (pointer: coarse) {
      /* Paint above the viewport while clipping horizontal overflow. */
      & { overflow-y: visible; }
    }
  }

  * {
    box-sizing: border-box;
  }

  ::selection {
    background: ${theme.palette.info.main};
    color: ${theme.palette.info.contrastText};
  }
`);

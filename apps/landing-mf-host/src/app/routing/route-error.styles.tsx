import { alpha, styled } from '@mui/material/styles';

import { safariPlaygroundPortrait } from '../safari-insets';

// language=postcss
export const RouteErrorStyles = styled('main')(({ theme }) => `
  & {
    --route-error-glow: radial-gradient(
      ellipse at 50% 32%,
      ${alpha(theme.palette.info.main, 0.13)},
      transparent 65%
    );
    background: var(--route-error-glow), ${theme.palette.background.default};
    color: ${theme.palette.text.primary};
    display: grid;
    min-height: 100dvh;
    padding: 1.25rem;
    place-items: center;
  }

  @supports (-webkit-touch-callout: none) {
    @media ${safariPlaygroundPortrait} {
      &[data-playground-error] {
        /* Blend the error glow into Safari's canvas at the top of the page. */
        background-image:
          linear-gradient(${theme.palette.background.default}, transparent 1.25rem),
          var(--route-error-glow);
      }
    }
  }

  & > div {
    background: ${theme.palette.background.paper};
    border: 1px solid ${theme.palette.divider};
    border-radius: 1rem;
    display: grid;
    gap: 0.875rem;
    max-width: 31rem;
    padding: clamp(1.25rem, 5vw, 2.5rem);
  }

  & h1 { letter-spacing: -0.045em; }

  .RouteError__actions {
    flex-wrap: wrap;
    margin-top: 0.5rem;
  }
`);

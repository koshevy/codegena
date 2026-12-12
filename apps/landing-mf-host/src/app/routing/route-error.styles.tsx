import { alpha, styled } from '@mui/material/styles';

// language=postcss
export const RouteErrorStyles = styled('main')(({ theme }) => `
  & {
    background:
      radial-gradient(
        ellipse at 50% 32%,
        ${alpha(theme.palette.info.main, 0.13)},
        transparent 65%
      ),
      ${theme.palette.background.default};
    color: ${theme.palette.text.primary};
    display: grid;
    min-height: 100dvh;
    padding: 1.25rem;
    place-items: center;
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

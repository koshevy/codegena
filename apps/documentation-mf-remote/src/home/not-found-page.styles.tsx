import { styled } from '@mui/material/styles';

// language=postcss
export const NotFoundPageStyles = styled('main')(({ theme }) => `
  & {
    align-items: center;
    display: flex;
    flex: 1 0 auto;
    flex-direction: column;
    justify-content: center;
    padding: clamp(3rem, 8vh, 6rem) var(--ifm-global-spacing);
    text-align: center;
  }

  & > svg {
    margin-bottom: 1.5rem;
    width: min(65%, 18rem);
  }

  & stop:first-of-type {
    stop-color: ${theme.palette.info.dark};
  }

  & stop:nth-of-type(2) {
    stop-color: ${theme.palette.primary.dark};
  }

  & stop:last-of-type {
    stop-color: ${theme.palette.secondary.dark};
  }

  & h1 {
    font-size: clamp(1.875rem, 10vw, 2.5rem);
    font-weight: ${theme.typography.fontWeightRegular};
    line-height: 1.25;
    margin-bottom: 0.75rem;
  }

  & p {
    color: ${theme.palette.text.secondary};
    font-size: 1rem;
    line-height: 1.6;
    margin-bottom: 2rem;
    text-wrap: balance;
  }
`);

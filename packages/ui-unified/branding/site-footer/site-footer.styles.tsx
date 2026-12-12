import Box from '@mui/material/Box';
import { styled } from '@mui/material/styles';

export const footerClasses = {
  brand: 'Footer__brand',
  navigation: 'Footer__navigation',
} as const;

// language=postcss
export const FooterStyles = styled(Box, {
  shouldForwardProp: (property) => property !== 'linkColumnCount',
})<{ linkColumnCount: number }>(({ linkColumnCount, theme }) => `
  & {
    background: ${theme.palette.background.paper};
    border-top: 1px solid ${theme.palette.divider};
    padding: clamp(2rem, 5vw, 5rem) clamp(1.25rem, 4vw, 4.5rem) 2rem;
  }

  .${footerClasses.navigation} {
    display: grid;
    font-size: 0.875rem;
    gap: 2rem 1.5rem;
    grid-template-columns:
      minmax(11rem, 1.3fr) repeat(${Math.max(linkColumnCount, 1)}, minmax(0, 1fr));
    margin-inline: auto;
    max-width: 1376px;
  }

  .${footerClasses.brand} {
    align-items: start;
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
    justify-content: space-between;
  }

  .${footerClasses.brand} p {
    color: ${theme.palette.text.secondary};
    font-size: 0.8125rem;
    margin: 0;
  }

  .${footerClasses.navigation} > span {
    color: ${theme.palette.text.secondary};
    font-family: monospace;
    font-size: 0.72rem;
    grid-column: 1 / -1;
    justify-self: end;
    letter-spacing: 0.12em;
    white-space: nowrap;
  }

  @media (width <= 1100px) {
    .${footerClasses.navigation} {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }

    .${footerClasses.brand} { grid-column: 1 / -1; }
  }

  @media (width <= 700px) {
    .${footerClasses.navigation} {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .${footerClasses.navigation} > span { display: none; }
  }
`);

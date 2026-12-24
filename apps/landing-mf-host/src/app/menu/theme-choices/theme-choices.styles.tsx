import Box from '@mui/material/Box';
import { alpha, styled } from '@mui/material/styles';

export const themeChoicesClasses = {
  group: 'ThemeChoices__group',
} as const;

// language=postcss
export const ThemeChoicesStyles = styled(Box)(({ theme }) => `
  & {
    color: ${theme.palette.text.primary};
  }

  & h2 {
    font-size: clamp(1.5rem, 4vw, 2.25rem);
    font-weight: 300;
    letter-spacing: -0.055em;
    line-height: 1.08;
    margin: 0 0 1.5rem;
  }

  .${themeChoicesClasses.group} {
    align-items: flex-start;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  &[data-compact] {
    margin-block-start: var(--compact-theme-margin-start, 0px);
  }

  &[data-compact] .${themeChoicesClasses.group} {
    border: 1px solid ${alpha(theme.palette.text.primary, 0.12)};
    border-radius: ${theme.shape.borderRadius}px;
    flex-direction: row;
    gap: 0;
    width: fit-content;
  }

  &[data-compact] .MuiToggleButton-root {
    height: 44px;
    justify-content: center;
    min-width: 44px;
    padding: 0;
  }

  @media (max-width: 900px) {
    &:not([data-compact]) { display: none; }
  }
`);

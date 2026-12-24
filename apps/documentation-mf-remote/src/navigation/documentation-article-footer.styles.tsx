import Box from '@mui/material/Box';
import { styled } from '@mui/material/styles';

// language=postcss
export const DocumentationArticleFooterStyles = styled(Box)(({ theme }) => `
  & {
    background-color: ${theme.palette.background.paper};
    border-radius: ${theme.shape.borderRadius * 2}px;
    display: grid;
    gap: 0.5rem;
    isolation: isolate;
    margin-block: 2rem 1.5rem;
    overflow: hidden;
    padding: clamp(1rem, 3vw, 1.5rem);
    position: relative;
  }

  &::before {
    background: linear-gradient(
      135deg,
      ${theme.palette.info.main},
      ${theme.palette.secondary.main}
    );
    content: '';
    inset: 0;
    mask-position: center;
    mask-repeat: no-repeat;
    mask-size: cover;
    opacity: 0.13;
    pointer-events: none;
    position: absolute;
    z-index: -1;
  }

  & h2 {
    font-family: inherit;
    font-size: 1rem;
    font-weight: ${theme.typography.fontWeightBold};
    margin: 0;
  }

  & p {
    margin: 0;
  }

  & nav {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem 1rem;
  }

  & .MuiTypography-caption {
    color: ${theme.palette.text.secondary};
  }
`);

import Box from '@mui/material/Box';
import { styled } from '@mui/material/styles';

export const playgroundRootClass = 'Playground__root';

// language=postcss
export const PlaygroundStyles = styled(Box)(({ theme }) => `
  & {
    background: ${theme.palette.background.default};
    color: ${theme.palette.text.primary};
    display: flex;
    flex-direction: column;
    height: 100vh;
    min-height: 540px;
    overflow: hidden;
    position: relative;
    width: 100%;
    user-select: none;
  }

  @media (width <= 700px) {
    & {
      height: 100dvh;
      min-height: 0;
    }
  }
`);

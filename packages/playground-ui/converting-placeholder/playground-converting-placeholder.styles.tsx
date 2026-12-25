import Box from '@mui/material/Box';
import { alpha, styled } from '@mui/material/styles';

export const playgroundConvertingPlaceholderClasses = {
  message: 'PlaygroundConvertingPlaceholder__message',
};

// language=postcss
export const PlaygroundConvertingPlaceholderStyles = styled(Box)(({ theme }) => `
  & {
    align-items: center;
    background-image: radial-gradient(
      ellipse closest-side at 50% 46%,
      ${alpha(theme.palette.info.main, 0.09)},
      ${alpha(theme.palette.primary.main, 0.065)} 36%,
      ${alpha(theme.palette.secondary.main, 0.04)} 65%,
      transparent
    );
    color: ${theme.palette.text.secondary};
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: ${theme.spacing(10)};
    justify-content: center;
    min-height: 100vh;
    min-height: 100svh;
    padding: ${theme.spacing(4)};
    text-align: center;
  }

  & .${playgroundConvertingPlaceholderClasses.message} {
    inline-size: min(100%, 32ch);
    min-height: 3lh;
  }
`);

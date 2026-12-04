import Box from '@mui/material/Box';
import { alpha, styled } from '@mui/material/styles';

export const playgroundConvertingPlaceholderClasses = {
  artwork: 'PlaygroundConvertingPlaceholder__artwork',
  mark: 'PlaygroundConvertingPlaceholder__mark',
  message: 'PlaygroundConvertingPlaceholder__message',
  progress: 'PlaygroundConvertingPlaceholder__progress',
};

// language=postcss
export const PlaygroundConvertingPlaceholderStyles = styled(Box)(({ theme }) => `
  & {
    align-items: center;
    color: ${theme.palette.text.secondary};
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 2rem;
    justify-content: center;
    min-height: 100vh;
    padding: ${theme.spacing(4)};
    text-align: center;
  }

  & .${playgroundConvertingPlaceholderClasses.artwork} {
    align-items: center;
    background: radial-gradient(
      circle at 35% 30%,
      ${alpha(theme.palette.primary.main, 0.2)},
      ${alpha(theme.palette.secondary.main, 0.08)} 72%
    );
    border-radius: 50%;
    box-shadow: 0 0 0 12px ${alpha(theme.palette.primary.main, 0.05)};
    display: flex;
    height: 112px;
    justify-content: center;
    width: 112px;
  }

  & .${playgroundConvertingPlaceholderClasses.mark} {
    animation: playground-conversion-turn 6s ease-out infinite;
    display: block;
    height: 80px;
    transform-origin: center;
    width: 80px;
  }

  & .${playgroundConvertingPlaceholderClasses.message} {
    inline-size: min(100%, 32ch);
    min-height: 3lh;
  }

  @keyframes playground-conversion-turn {
    0%, 12% { transform: rotate(0deg); }
    16.6667%, 28.6667% { transform: rotate(60deg); }
    33.3333%, 45.3333% { transform: rotate(120deg); }
    50%, 62% { transform: rotate(180deg); }
    66.6667%, 78.6667% { transform: rotate(240deg); }
    83.3333%, 95.3333% { transform: rotate(300deg); }
    100% { transform: rotate(360deg); }
  }

  @media (prefers-reduced-motion: reduce) {
    & .${playgroundConvertingPlaceholderClasses.mark} {
      animation: none;
    }
  }

  & .${playgroundConvertingPlaceholderClasses.progress} {
    color: ${theme.palette.primary.main};
  }
`);

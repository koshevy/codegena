import { alpha, type Theme } from '@mui/material/styles';

// language=postcss
export function getPlaygroundNavigationBackground(theme: Theme): string {
  return `
    radial-gradient(
      ellipse 60% 45% at 16% 16%,
      ${alpha(theme.palette.primary.main, 0.11)},
      transparent 100%
    ),
    radial-gradient(
      ellipse 58% 52% at 88% 82%,
      ${alpha(theme.palette.secondary.main, 0.09)},
      transparent 100%
    ),
    linear-gradient(
      145deg,
      ${theme.palette.background.paper},
      ${theme.palette.background.default} 55%,
      ${theme.palette.background.paper}
    )
  `;
}

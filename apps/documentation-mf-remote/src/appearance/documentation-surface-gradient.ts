import { alpha, type Theme } from '@mui/material/styles';

export function getDocumentationSurfaceGradient(theme: Theme, opacity: number): string {
  const { info, primary, secondary } = theme.palette;

  return `linear-gradient(
    90deg,
    ${alpha(info.light, opacity)},
    ${alpha(primary.light, opacity)},
    ${alpha(secondary.light, opacity)}
  )`;
}

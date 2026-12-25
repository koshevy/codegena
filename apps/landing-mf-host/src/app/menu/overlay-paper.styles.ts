import type { Theme } from '@mui/material/styles';

export const overlayClasses = {
  content: 'Overlay__content',
} as const;

// language=postcss
export function overlayPaperStyles(theme: Theme): string {
  return `
    background: ${theme.palette.background.paper};
    box-sizing: border-box;
    color: ${theme.palette.text.primary};
    height: 100dvh;
    overflow-y: auto;
    padding: clamp(1.5rem, 4vw, 4rem);
    pointer-events: auto;
    width: 100vw;

    @media (max-width: 900px) {
      padding: 1.25rem;
    }

    @supports (-webkit-touch-callout: none) {
      @media (width <= 900px) and (hover: none) and (pointer: coarse) {
        --overlay-toolbar-overhang: calc(100lvh - 100dvh + 4rem);

        height: calc(100dvh + var(--overlay-toolbar-overhang));
        overscroll-behavior: contain;
        padding-bottom: 0;
      }
    }
  `;
}

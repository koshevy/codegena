import { fontFamilies } from '@codegena/ui-theme';
import { GradientButton } from '@codegena/ui-unified/buttons';
import type Link from '@docusaurus/core/lib/client/exports/Link';
import { alpha, styled, type Theme } from '@mui/material/styles';

import { getDocumentationSurfaceGradient } from '../appearance';

export const docsHomeClasses = {
  description: 'DocsHome__description',
  hero: 'DocsHome__hero',
  icon: 'DocsHome__icon',
  label: 'DocsHome__label',
  lead: 'DocsHome__lead',
  section: 'DocsHome__section',
  text: 'DocsHome__text',
  title: 'DocsHome__title',
  titleBrand: 'DocsHome__titleBrand',
  wordmark: 'DocsHome__wordmark',
  wordmarkBlock: 'DocsHome__wordmarkBlock',
} as const;

// language=postcss
export const DocsHomeStyles = styled('div')(({ theme }) => `
  /* The wordmark spans the hero, which is as wide as the welcome text. */
  .${docsHomeClasses.hero} {
    container-type: inline-size;
    max-width: 48rem;
    margin-bottom: calc(var(--ifm-global-spacing) * 2.5);
  }

  .${docsHomeClasses.wordmark} {
    background: none;
    border: 0;
    color: ${theme.palette.text.disabled};

    /* The web font has no box-drawing characters; these system fonts do. */
    font-family: Menlo, Monaco, Consolas, 'DejaVu Sans Mono', 'Courier New', monospace;

    /*
     * Full width: the wordmark is 69 columns, and a column of these fonts is
     * about 0.602em wide.
     */
    font-size: calc(100cqi / (69 * 0.602));
    line-height: 1.15;
    margin: 0 0 calc(var(--ifm-global-spacing) * 1.5);
    overflow: hidden;
    padding: 0;
  }

  /* Solid cells, as the CLI draws them with a background color. */
  .${docsHomeClasses.wordmarkBlock} {
    background-color: ${theme.palette.mode === 'dark'
      ? theme.palette.info.light
      : theme.palette.info.dark};
    color: transparent;
  }

  .${docsHomeClasses.title} {
    color: ${theme.palette.secondary.main};
    font-family: ${fontFamilies.mono};
    font-size: clamp(2rem, 6cqi, 3rem);
    font-weight: 700;
    letter-spacing: 0.02em;
    line-height: 1.25;
    margin-bottom: calc(var(--ifm-global-spacing) * 1.5);
    text-transform: uppercase;
  }

  /* The wordmark already reads "Codegena"; screen readers still hear it here. */
  .${docsHomeClasses.titleBrand} {
    clip-path: inset(50%);
    height: 1px;
    overflow: hidden;
    position: absolute;
    white-space: nowrap;
    width: 1px;
  }

  .${docsHomeClasses.lead} {
    font-size: 1.05rem;
  }

  .${docsHomeClasses.section} {
    margin-top: calc(var(--ifm-global-spacing) * 2);
  }

  .${docsHomeClasses.section} h2 {
    font-size: 1.25rem;
    font-weight: ${theme.typography.fontWeightRegular};
    line-height: 1.25;
    margin-bottom: var(--ifm-global-spacing);
  }
`);

// language=postcss
export const DocsCardGridStyles = styled('div')`
  & {
    display: grid;
    gap: var(--ifm-global-spacing);
    grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr));
  }
`;

/**
 * The colors run forth and back, so the moving gradient repeats without a seam.
 */
function getLoopedGradient(
  { palette }: Theme,
  shade: 'light' | 'main',
  opacity: number,
): string {
  const { info, primary, secondary } = palette;
  const stops = [info, primary, secondary, primary, info]
    .map((color) => alpha(color[shade], opacity))
    .join(', ');

  return `linear-gradient(90deg, ${stops})`;
}

// language=postcss
export const DocsHomeCardStyles = styled(GradientButton<typeof Link>)(({ theme }) => {
  // Dark shades read well on a light page and light shades on a dark one.
  const iconShade = theme.palette.mode === 'dark' ? 'light' : 'dark';

  return `
  &.pagination-nav__link.MuiButton-root {
    align-items: start;
    display: flex;
    gap: 0.875rem;
    height: 100%;
    justify-content: start;
    letter-spacing: normal;
    padding: var(--ifm-global-spacing);
    text-align: start;
    text-transform: none;
  }

  & .${docsHomeClasses.icon} {
    background-image: ${getDocumentationSurfaceGradient(theme, 0.35)};
    border-radius: 0.5rem;
    flex: 0 0 2.25rem;
    height: 2.25rem;
    position: relative;
  }

  & .${docsHomeClasses.icon}::after {
    content: '';
    inset: 0.5rem;
    position: absolute;
  }

  & .${docsHomeClasses.icon}:not([data-brand-icon])::after {
    background-image: linear-gradient(
      135deg,
      ${theme.palette.info[iconShade]},
      ${theme.palette.primary[iconShade]},
      ${theme.palette.secondary[iconShade]}
    );
    mask: var(--docs-home-icon) center / contain no-repeat;
  }

  & .${docsHomeClasses.icon}[data-brand-icon]::after {
    background: var(--docs-home-icon) center / contain no-repeat;
  }

  & .${docsHomeClasses.text} {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    min-width: 0;
  }

  & .${docsHomeClasses.text} > .MuiChip-root {
    align-self: start;
  }

  & .${docsHomeClasses.label} {
    color: ${theme.palette.text.primary};
    font-size: 1rem;
    font-weight: 500;
    line-height: 1.3;
  }

  & .${docsHomeClasses.label}::after {
    content: ' »' / '';
  }

  & .${docsHomeClasses.description} {
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    color: ${theme.palette.text.secondary};
    display: -webkit-box;
    font-size: 0.8125rem;
    font-weight: 400;
    line-height: 1.4;
    overflow: hidden;
  }

  @media (forced-colors: none) {
    &.MuiButton-outlined:not(.Mui-disabled) {
      border-color: ${theme.palette.divider};

      &::before {
        background-image: linear-gradient(
          90deg,
          ${theme.palette.info.main},
          ${theme.palette.primary.main},
          ${theme.palette.secondary.main}
        );
        opacity: 0;
      }

      &:active {
        border-color: transparent;
      }

      &:active::before {
        opacity: 1;
      }

      @media (hover: hover) {
        &:hover {
          background-color: transparent;
          background-image: ${getDocumentationSurfaceGradient(theme, 0.5)};
          border-color: transparent;
        }

        &:hover::before {
          opacity: 1;
        }

        &:hover .${docsHomeClasses.description} {
          color: ${alpha(theme.palette.text.primary, 0.85)};
        }
      }
    }

    &.MuiButton-outlined[data-highlighted]:not(.Mui-disabled) {
      background-image: ${getLoopedGradient(theme, 'light', 0.5)};
      border-color: transparent;

      &,
      &::before {
        animation: docs-home-card-gradient 8s linear infinite;
        background-size: 200% 100%;
      }

      &::before {
        background-image: ${getLoopedGradient(theme, 'main', 1)};
      }

      & .${docsHomeClasses.description} {
        color: ${alpha(theme.palette.text.primary, 0.85)};
      }

      @media (hover: hover) {
        &:hover {
          background-image: ${getLoopedGradient(theme, 'light', 0.7)};
        }
      }

      @media (prefers-reduced-motion: reduce) {
        &,
        &::before {
          animation: none;
        }
      }
    }
  }

  @media (forced-colors: active) {
    & .${docsHomeClasses.icon}::after {
      background: CanvasText;
    }
  }

  @keyframes docs-home-card-gradient {
    from {
      background-position: 200% 0;
    }

    to {
      background-position: 0 0;
    }
  }
`;
});

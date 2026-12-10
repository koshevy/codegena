import { GradientButton } from '@codegena/ui-unified/buttons';
import type Link from '@docusaurus/core/lib/client/exports/Link';
import { alpha, styled } from '@mui/material/styles';

// language=postcss
export const PaginatorNavLinkStyles = styled(GradientButton<typeof Link>)(({ theme }) => `
  &.pagination-nav__link.MuiButton-root {
    display: block;
    letter-spacing: normal;
    padding: var(--ifm-global-spacing);
    text-transform: none;
  }

  & .pagination-nav__sublabel {
    color: ${theme.palette.text.secondary};
    font-weight: 400;
  }

  & .pagination-nav__label {
    color: ${theme.palette.text.primary};
    font-weight: 400;
  }

  &.pagination-nav__link--prev .pagination-nav__label::before {
    content: '« ' / '';
  }

  &.pagination-nav__link--next .pagination-nav__label::after {
    content: ' »' / '';
  }

  @media (forced-colors: none) {
    .documentation-pagination &.MuiButton-outlined:not(.Mui-disabled) {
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
          background-image: linear-gradient(
            90deg,
            ${alpha(theme.palette.info.light, 0.5)},
            ${alpha(theme.palette.primary.light, 0.5)},
            ${alpha(theme.palette.secondary.light, 0.5)}
          );
          border-color: transparent;
        }

        &:hover::before {
          opacity: 1;
        }

        &:hover .pagination-nav__sublabel {
          color: ${theme.palette.text.primary};
        }
      }
    }
  }
`);

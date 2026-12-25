import Box from '@mui/material/Box';
import { alpha, styled } from '@mui/material/styles';

export const overlayFooterClasses = {
  brand: 'OverlayFooter__brand',
  contact: 'OverlayFooter__contact',
  policies: 'OverlayFooter__policies',
} as const;

// language=postcss
export const OverlayFooterStyles = styled(Box)(({ theme }) => `
  & {
    align-items: end;
    display: grid;
    gap: 1.25rem 2rem;
    grid-template-areas: 'brand policies' 'brand contact';
    grid-template-columns: minmax(0, 1fr) auto;

    @supports (-webkit-touch-callout: none) {
      @media (width <= 900px) and (hover: none) and (pointer: coarse) {
        /* Keep the bottom spacing in the content that Safari actually scrolls. */
        padding-bottom: calc(1.25rem + var(--overlay-toolbar-overhang, 0px));
      }
    }
  }

  .${overlayFooterClasses.brand} {
    grid-area: brand;
    max-width: 100%;
  }

  .${overlayFooterClasses.contact} {
    grid-area: contact;
    justify-self: end;
    text-align: right;
  }

  .${overlayFooterClasses.policies} {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem 1rem;
    grid-area: policies;
    justify-content: flex-end;
  }

  .${overlayFooterClasses.policies} a {
    color: ${theme.palette.text.secondary};
    font-size: 0.75rem;
    text-decoration-color: ${alpha(theme.palette.info.main, 0.45)};
  }

  @media (max-width: 900px) {
    & {
      gap: 1.25rem;
      grid-template-areas: 'policies' 'contact' 'brand';
      grid-template-columns: 1fr;
    }
  }

  &[data-phone='true'] {
    align-items: center;
    gap: 1.5rem 1rem;
    grid-template-areas: 'policies policies' 'brand contact';
    grid-template-columns: minmax(0, 1fr) auto;

    .${overlayFooterClasses.policies} {
      align-items: flex-start;
      flex-direction: column;
      gap: 0.75rem;
    }

    .${overlayFooterClasses.policies} a {
      font-size: 1.125rem;
    }

  }
`);

import Box from '@mui/material/Box';
import Dialog from '@mui/material/Dialog';
import { alpha, styled } from '@mui/material/styles';

export const docsIllustrationClasses = {
  close: 'DocsIllustration__close',
  frame: 'DocsIllustration__frame',
  fullscreen: 'DocsIllustration__fullscreen',
  preview: 'DocsIllustration__preview',
} as const;

// language=postcss
export const DocsIllustrationStyles = styled(Box)(({ theme }) => `
  & {
    margin: ${theme.spacing(3, 0)};
    min-width: 0;
  }

  .${docsIllustrationClasses.frame} {
    --docs-illustration-radius: ${theme.shape.borderRadius + 4}px;

    border-radius: var(--docs-illustration-radius);
    overflow: hidden;
  }

  .${docsIllustrationClasses.preview} {
    cursor: zoom-in;
    display: block;
    width: 100%;

    img {
      display: block;
      height: auto;
      width: 100%;
    }

    &.Mui-focusVisible::after {
      border: 2px solid ${theme.palette.info.main};
      border-radius: var(--docs-illustration-radius);
      content: '';
      inset: 0;
      pointer-events: none;
      position: absolute;
    }
  }
`);

// language=postcss
export const DocsIllustrationDialogStyles = styled(Dialog)(({ theme }) => {
  const { action, text } = theme.palette;
  const hoverColor = alpha(text.primary, action.hoverOpacity);

  return `
    .MuiDialog-paper {
      box-sizing: border-box;
      padding: ${theme.spacing(7, 2, 2)};
      position: relative;
    }

    .${docsIllustrationClasses.close} {
      color: ${text.primary};
      inset-block-start: ${theme.spacing(1)};
      inset-inline-end: ${theme.spacing(1)};
      position: absolute;

      @media (hover: hover) {
        &:hover {
          background-color: ${hoverColor};
        }
      }

      /* Match the close icon through both phases of the themed ripple. */
      .MuiTouchRipple-child {
        background-color: ${text.primary} !important;
      }

      &.Mui-focusVisible {
        outline: 2px solid ${text.primary};
        outline-offset: -2px;
      }
    }

    .${docsIllustrationClasses.fullscreen} {
      display: flex;
      flex: 1;
      flex-direction: column;
      margin: 0;
      min-height: 0;

      &:not([data-image-fit='intrinsic']) img {
        flex: 1;
        min-height: 0;
        object-fit: contain;
        width: 100%;
      }

      &[data-image-fit='intrinsic'] {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        grid-template-rows: minmax(0, 1fr) auto;

        img {
          height: auto;
          max-height: 100%;
          max-width: 100%;
          place-self: center;
          width: auto;
        }
      }
    }
  `;
});

import { ThemedScrollAreaStyles } from '@codegena/ui-unified/scrolling';
import { alpha, styled } from '@mui/material/styles';

export const generatedFileDetailsClasses = {
  container: 'GeneratedFileDetails__container',
  root: 'GeneratedFileDetails__root',
  singleFile: 'GeneratedFileDetails__singleFile',
  windowScroll: 'GeneratedFileDetails__windowScroll',
  files: 'GeneratedFileDetails__files',
};

// language=postcss
export const GeneratedFileDetailsContainerStyles = styled(
  ThemedScrollAreaStyles,
)(({ theme }) => `
  & {
    flex: 1;
    min-height: 0;
    position: relative;
  }

  &:not(.${generatedFileDetailsClasses.windowScroll}) {
    &::after {
      background: ${alpha(theme.palette.background.paper, 0.6)};
      block-size: var(--playground-bottom-inset, 0);
      bottom: 0;
      content: '';
      inset-inline: 0;
      pointer-events: none;
      position: absolute;
      z-index: 1;
    }

    & > button {
      bottom: var(--playground-bottom-inset, 0);
    }
  }

  @supports (-webkit-touch-callout: none) {
    @media (hover: none) and (pointer: coarse) {
      &:not(.${generatedFileDetailsClasses.windowScroll}) > button {
        min-height: 44px;
        touch-action: manipulation;
      }
    }
  }

  &.${generatedFileDetailsClasses.windowScroll} {
    height: auto;
  }
`);

// language=postcss
export const GeneratedFileDetailsStyles = styled('div')(({ theme }) => `
  & {
    background: ${theme.palette.background.default};
    display: flex;
    flex-direction: column;
    height: 100%;
    min-height: 0;
    min-width: 0;
    overflow-y: auto;
  }

  @media (hover: none) and (pointer: coarse) {
    /* The virtual list owns the scroll anchor when the set of mounted files changes. */
    & { overflow-anchor: none; }
  }

  &::after {
    block-size: var(--playground-bottom-inset, 0);
    content: '';
    flex: none;
  }

  &.${generatedFileDetailsClasses.windowScroll} {
    height: auto;
    overflow: visible;
  }

  &.${generatedFileDetailsClasses.singleFile} {
    overflow: hidden;

    &::after {
      content: none;
    }
  }

  & .${generatedFileDetailsClasses.files} {
    flex: 0 0 auto;
    min-width: 0;
    padding: ${theme.spacing(2)};
  }
`);

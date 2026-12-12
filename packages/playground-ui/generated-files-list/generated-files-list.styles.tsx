import Box from '@mui/material/Box';
import { styled } from '@mui/material/styles';

export const generatedFilesListClasses = {
  root: 'GeneratedFilesList__root',
};

// language=postcss
export const GeneratedFilesListStyles = styled(Box)(() => `
  & {
    background: transparent;
    container-type: inline-size;
    height: 100%;
    overflow: auto;
  }

  @media (hover: none) and (pointer: coarse) {
    & {
      box-sizing: border-box;
      padding-bottom: 0.4rem;
    }
  }

  &::after {
    /* Keep the inset in the scroll content. OverlayScrollbars sets viewport padding. */
    content: '';
    display: block;
    height: var(--playground-bottom-inset, 0);
  }
`);

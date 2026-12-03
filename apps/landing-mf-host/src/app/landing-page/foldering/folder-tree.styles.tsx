import Box from '@mui/material/Box';
import { styled } from '@mui/material/styles';

// language=postcss
export const FolderTreeStyles = styled(Box)`
  & {
    height: 100%;
    min-height: 0;
  }

  & [role='tree'] {
    // The themed scroll viewport resets padding,
    // so leave clearance in the tree.
    padding-bottom: calc(var(--peel-toolbar-inset) + 0.4rem);
  }
`;

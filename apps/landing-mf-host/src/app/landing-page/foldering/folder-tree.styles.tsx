import Box from '@mui/material/Box';
import { styled } from '@mui/material/styles';

// language=postcss
export const FolderTreeStyles = styled(Box)`
  & {
    height: 100%;
    min-height: 0;
  }

  & [role='tree'] {
    padding-bottom: var(--peel-toolbar-inset, 0px);
  }
`;

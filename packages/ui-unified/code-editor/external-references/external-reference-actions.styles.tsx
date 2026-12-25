import Box from '@mui/material/Box';
import { styled } from '@mui/material/styles';

// language=postcss
export const ExternalReferenceActionsStyles = styled(Box)(({ theme }) => `
  & {
    display: grid;
    gap: ${theme.spacing(1)};
    padding: ${theme.spacing(1)};
  }
`);

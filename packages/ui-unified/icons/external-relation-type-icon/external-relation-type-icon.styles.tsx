import Box from '@mui/material/Box';
import { styled } from '@mui/material/styles';

// language=postcss
export const ExternalRelationTypeIconStyles = styled(Box)(({ theme }) => `
  & {
    color: ${theme.palette.info.main};
    display: inline-flex;
  }
`);

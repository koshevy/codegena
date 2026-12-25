import { styled } from '@mui/material/styles';

// language=postcss
export const ApplicationLayoutStyles = styled('main')`
  display: flex;
  height: 100dvh;

  > * {
    height: 100%;
    min-height: 0;
    width: 100%;
  }
`;

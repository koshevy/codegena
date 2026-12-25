import Alert from '@mui/material/Alert';
import Snackbar from '@mui/material/Snackbar';
import { styled } from '@mui/material/styles';
import type { ReactElement } from 'react';

// language=postcss
const SlowConnectionAlert = styled(Alert)(({ theme }) => `
  & {
    background-color: ${theme.palette.warning.main};
    color: ${theme.palette.warning.contrastText};
    font-weight: 400;
  }
`);

export function SlowConnectionWarning(): ReactElement {
  return (
    <Snackbar
      anchorOrigin={{ horizontal: 'center', vertical: 'bottom' }}
      open
      transitionDuration={0}
    >
      <SlowConnectionAlert
        role="status"
        severity="warning"
        variant="filled"
      >
        Your connection still seems slow. Please wait for the page to finish loading.
      </SlowConnectionAlert>
    </Snackbar>
  );
}

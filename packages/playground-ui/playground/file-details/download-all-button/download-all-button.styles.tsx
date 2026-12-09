import { PanelActionButton } from '@codegena/ui-unified/panels';
import { styled } from '@mui/material/styles';

// language=postcss
export const DownloadAllButtonStyles = styled(PanelActionButton)(() => `
  & .DownloadAllButton__spinner {
    animation: download-all-spin 900ms linear infinite;
  }

  @keyframes download-all-spin {
    to { transform: rotate(360deg); }
  }
`);

import Drawer from '@mui/material/Drawer';
import { styled } from '@mui/material/styles';

import { overlayClasses, overlayPaperStyles } from './overlay-paper.styles';

// language=postcss
export const OverlayStyles = styled(Drawer)(({ theme }) => `
  .MuiDrawer-paper { ${overlayPaperStyles(theme)} }

  .${overlayClasses.content} {
    display: flex;
    flex-direction: column;
    min-height: 100%;
  }

  .${overlayClasses.content} > :last-child { margin-top: auto; }
`);

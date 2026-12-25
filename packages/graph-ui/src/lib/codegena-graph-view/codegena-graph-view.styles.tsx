import Paper from '@mui/material/Paper';
import { alpha, styled } from '@mui/material/styles';

export const codegenaGraphViewClasses = {
  root: 'CodegenaGraphView__root',
  embedded: 'CodegenaGraphView__embedded',
  canvas: 'CodegenaGraphView__canvas',
};

// language=postcss
export const CodegenaGraphViewStyles = styled(Paper)(({ theme }) => `
  & {
    background-color: ${theme.palette.background.paper};
    border: 1px solid ${theme.palette.divider};
    border-radius: ${theme.shape.borderRadius * 2}px;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  &.${codegenaGraphViewClasses.embedded} {
    background-color: transparent;
    border: 0;
    border-radius: 0;
  }

  &.${codegenaGraphViewClasses.embedded} .${codegenaGraphViewClasses.canvas} {
    background-color: transparent;
  }

  .${codegenaGraphViewClasses.canvas} {
    background-color: ${theme.palette.background.default};
    flex: 1;
    min-height: 0;
    position: relative;
  }

  .${codegenaGraphViewClasses.canvas} .react-flow__controls {
    border: 1px solid ${theme.palette.divider};
    border-radius: ${theme.shape.borderRadius}px;
    box-shadow: ${theme.shadows[2]};
    overflow: hidden;
  }

  .${codegenaGraphViewClasses.canvas} .react-flow__controls-button {
    background-color: ${theme.palette.background.paper};
    border-bottom-color: ${theme.palette.divider};
    fill: ${theme.palette.text.secondary};
  }

  .${codegenaGraphViewClasses.canvas} .react-flow__attribution {
    color: ${theme.palette.primary.main};
  }

  .${codegenaGraphViewClasses.canvas} .react-flow__attribution a {
    color: inherit;
  }

  @media (hover: hover), (pointer: fine) {
    .${codegenaGraphViewClasses.canvas} .react-flow__attribution {
      background: transparent;
      margin: 4px;
      padding: 0;
    }

    .${codegenaGraphViewClasses.canvas} [aria-label='React Flow attribution'] {
      border: 1px solid ${alpha(theme.palette.primary.main, 0.65)};
      border-radius: ${theme.shape.borderRadius}px;
      display: block;
      font-size: 0.625rem;
      line-height: 1.3;
      padding: 1px 4px;
    }
  }

  @media (hover: none) and (pointer: coarse) {
    .${codegenaGraphViewClasses.canvas} .react-flow__attribution.bottom {
      background: transparent;
      bottom: max(0.5rem, env(safe-area-inset-bottom));
      left: 50%;
      right: auto;
      translate: -50% 0;
    }

    .${codegenaGraphViewClasses.canvas} .react-flow__attribution a {
      color: ${alpha(theme.palette.info.dark, 0.65)};
    }
  }

  .${codegenaGraphViewClasses.canvas} .react-flow__node:focus-visible {
    border-radius: ${theme.shape.borderRadius}px;
    outline: 2px solid ${theme.palette.primary.main};
    outline-offset: 4px;
  }
`);

import Box from '@mui/material/Box';
import { styled } from '@mui/material/styles';

export const playgroundSourceSchemaClasses = {
  scrollInset: 'PlaygroundSourceSchema__scrollInset',
} as const;

// language=postcss
export const PlaygroundSourceSchemaBodyStyles = styled(Box)(() => `
  & {
    height: 100%;
    position: relative;
  }

  & > .${playgroundSourceSchemaClasses.scrollInset} {
    block-size: var(--playground-bottom-inset, 0);
    inline-size: 0;
    pointer-events: none;
    position: absolute;
    visibility: hidden;
  }
`);

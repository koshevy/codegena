import { fontFamilies } from '@codegena/ui-theme';
import Box from '@mui/material/Box';
import { styled } from '@mui/material/styles';

export const searchIllustrationClasses = {
  action: 'SearchIllustration__action',
} as const;

// language=postcss
export const SearchIllustrationStyles = styled(Box)`
  & {
    align-items: center;
    display: flex;
    justify-content: center;
    min-height: 28rem;
    position: relative;
  }

  & .MuiButton-root {
    z-index: 1;
  }

  & > .MuiButton-root,
  & .${searchIllustrationClasses.action} > .MuiButton-root {
    font-family: ${fontFamilies.roboto};
  }

  .${searchIllustrationClasses.action} {
    isolation: isolate;
    position: relative;
    z-index: 1;
  }

  @media (max-width: 700px) {
    & {
      min-height: 28svh;
      translate: 0 18svh;
    }

    & .MuiButton-root {
      max-width: 12rem;
    }
  }

  @media (width <= 700px) and (hover: none) and (pointer: coarse) {
    & .MuiButton-root:not(.Mui-disabled):active {
      transform: none;
    }
  }

  @media (max-width: 700px) and (max-height: 600px) {
    & {
      translate: 0 22svh;
    }

    & .MuiButton-root {
      max-width: 11rem;
    }
  }
`;

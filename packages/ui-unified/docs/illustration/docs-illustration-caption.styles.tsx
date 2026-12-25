import { styled } from '@mui/material/styles';

export const docsIllustrationCaptionClasses = {
  dot: 'DocsIllustrationCaption__dot',
  navigation: 'DocsIllustrationCaption__navigation',
} as const;

// language=postcss
export const DocsIllustrationCaptionStyles = styled('figcaption')(({ theme }) => `
  & {
    color: ${theme.palette.text.secondary};
    font-size: ${theme.typography.body2.fontSize};
    margin-block-start: ${theme.spacing(1)};
    text-align: center;
  }

  .${docsIllustrationCaptionClasses.navigation} {
    align-items: center;
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
  }

  .${docsIllustrationCaptionClasses.dot} {
    height: 1.75rem;
    width: 1.75rem;

    &::before {
      background: ${theme.palette.text.disabled};
      border-radius: 50%;
      content: '';
      height: 0.45rem;
      width: 0.45rem;
    }

    &[aria-current='true']::before {
      background: ${theme.palette.info.main};
    }
  }

  .MuiIconButton-root.Mui-focusVisible {
    outline: 2px solid ${theme.palette.info.main};
    outline-offset: -2px;
  }
`);

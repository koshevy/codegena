import { styled } from '@mui/material/styles';
import Tabs from '@mui/material/Tabs';

export const DocsTabPanelStyles = styled('div')({
  // A margin collapses with the content's own one, so the gap below is not doubled.
  marginBottom: '1rem',
  paddingTop: '1rem',
});

const arrowWidth = '2.5rem';

/**
 * The scroll arrows lie over the row and appear only while there is something to
 * scroll to, so the first tab always starts at the edge. The row fades out under them.
 */
// language=postcss
export const DocsTabsStyles = styled(Tabs)(({ theme }) => `
  & {
    border-bottom: 1px solid ${theme.palette.divider};
    min-height: 0;
    position: relative;
  }

  & .MuiTabs-scroller {
    --tabs-fade-start: 0rem;
    --tabs-fade-end: 0rem;

    /* Keep the focused tab clear of the arrows when scrolling rounds to a CSS pixel. */
    scroll-padding-inline: calc(${arrowWidth} + 1px);
  }

  & .MuiTabScrollButton-root {
    inset-block: 0;
    left: 0;
    position: absolute;
    width: ${arrowWidth};
    z-index: 1;
  }

  & .MuiTabs-scroller ~ .MuiTabScrollButton-root {
    left: auto;
    right: 0;
  }

  & .MuiTabScrollButton-root.Mui-disabled {
    display: none;
  }

  ${theme.breakpoints.up('sm')} {
    & .MuiTabs-scroller {
      mask-image: linear-gradient(
        90deg,
        transparent calc(var(--tabs-fade-start) * 0.75),
        black var(--tabs-fade-start),
        black calc(100% - var(--tabs-fade-end)),
        transparent calc(100% - var(--tabs-fade-end) * 0.75)
      );
    }

    & .MuiTabScrollButton-root:not(.Mui-disabled) ~ .MuiTabs-scroller {
      --tabs-fade-start: ${arrowWidth};
    }

    & .MuiTabs-scroller:has(~ .MuiTabScrollButton-root:not(.Mui-disabled)) {
      --tabs-fade-end: ${arrowWidth};
    }
  }

  & .MuiTabs-flexContainer {
    gap: 1.25rem;
  }

  & .MuiTab-root {
    color: ${theme.palette.text.secondary};
    font-size: inherit;
    font-weight: 500;
    min-height: 0;
    min-width: 0;
    padding: 0.75rem 0.25rem;
    text-transform: none;
  }

  & .MuiTab-root:hover,
  & .MuiTab-root.Mui-selected {
    color: ${theme.palette.info.dark};
  }

  & .MuiTab-root.Mui-focusVisible {
    outline: 2px solid ${theme.palette.info.dark};
    outline-offset: -2px;
  }

  & .MuiTabs-indicator {
    background-color: ${theme.palette.info.dark};
  }
`);

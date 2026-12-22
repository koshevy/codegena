import Accordion from '@mui/material/Accordion';
import { styled } from '@mui/material/styles';

export const docsFaqItemClasses = {
  heading: 'DocsFaqItem__heading',
  permalink: 'DocsFaqItem__permalink',
} as const;

// language=postcss
export const DocsFaqItemStyles = styled(Accordion)(({ theme }) => {
  const { divider, info, text } = theme.palette;

  return `
  & {
    background: none;
    color: ${text.primary};
    scroll-margin-top: calc(var(--ifm-navbar-height, 0px) + 1rem);
  }

  /* MUI hides its own divider next to an open item; the border stays. */
  &::before {
    display: none;
  }

  &:not(:last-of-type) {
    border-bottom: 1px solid ${divider};
  }

  /* The article styles its headings; here the question sets the look. */
  & .${docsFaqItemClasses.heading} {
    font: inherit;
    margin: 0;
  }

  & .MuiAccordionSummary-root {
    flex-direction: row-reverse;
    font-weight: 500;
    gap: 0.75rem;
    min-height: 0;
    padding: 0.85rem 0;
  }

  & .MuiAccordionSummary-root:hover,
  & .MuiAccordionSummary-root.Mui-expanded {
    color: ${info.dark};
  }

  & .MuiAccordionSummary-root.Mui-focusVisible {
    background: none;
    border-radius: 0.25rem;
    outline: 2px solid ${info.dark};
    outline-offset: -2px;
  }

  & .MuiAccordionSummary-content {
    margin: 0;
  }

  /* The chevron points at the question and turns down to its answer. */
  & .MuiAccordionSummary-expandIconWrapper {
    color: ${text.secondary};
  }

  & .MuiAccordionSummary-root:hover .MuiAccordionSummary-expandIconWrapper,
  & .MuiAccordionSummary-expandIconWrapper.Mui-expanded {
    color: inherit;
  }

  & .MuiAccordionSummary-expandIconWrapper.Mui-expanded {
    transform: rotate(90deg);
  }

  /* Aligns the answer with the question: the icon and the gap after it. */
  & .MuiAccordionDetails-root {
    color: ${text.secondary};
    padding: 0 0 1.1rem calc(1rem + 0.75rem);
    position: relative;
  }

  & .MuiAccordionDetails-root > :last-child {
    margin-bottom: 0;
  }

  /* Use the chevron gutter without changing how the answer wraps. */
  & .${docsFaqItemClasses.permalink} {
    align-items: center;
    border-radius: 0.25rem;
    color: ${info.dark};
    display: inline-flex;
    height: 1.5rem;
    inset-block-start: 0;
    inset-inline-start: -0.25rem;
    justify-content: center;
    position: absolute;
    width: 1.5rem;
  }

  & .${docsFaqItemClasses.permalink}:focus-visible {
    outline: 2px solid ${info.dark};
  }

  & .MuiAccordionDetails-root a code {
    color: inherit;
  }

  @media (scripting: none) {
    & {
      color: inherit;
    }

    & .MuiAccordionDetails-root {
      color: var(--ifm-font-color-secondary, inherit);
    }

    & .MuiAccordionDetails-root :is(p, li, a) > code {
      background-color: color-mix(in srgb, currentcolor 8%, transparent);
      color: inherit;
    }

    & .MuiAccordionSummary-root {
      display: none;
    }

    & .${docsFaqItemClasses.heading} noscript {
      display: block;
      font-weight: 500;
      padding-block: 0.85rem;
      padding-inline-start: 1.75rem;
    }

    & > .MuiCollapse-root {
      height: auto;
      overflow: visible;
      visibility: visible;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    & .MuiCollapse-root,
    & .MuiAccordionSummary-expandIconWrapper {
      transition: none;
    }
  }
`;
});

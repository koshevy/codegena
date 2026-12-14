import { SquareArrowUpRightExit } from 'lucide-static';

const externalLinkIcon = `url("data:image/svg+xml,${
  encodeURIComponent(SquareArrowUpRightExit)
}")`;

// language=postcss
export const externalLinkCss = String.raw`
  & .documentation-sidebar-llms > .menu__link > svg {
    background-color: currentcolor;
    flex-shrink: 0;
    margin-inline: auto 0;
    mask: ${externalLinkIcon} center / contain no-repeat;

    use {
      display: none;
    }
  }

  /* The no-break space keeps the icon on the same line as the link text. */
  & .theme-doc-markdown a[target='_blank']::after {
    background-color: currentcolor;
    content: '\00a0';
    mask: ${externalLinkIcon} right center / 0.85em no-repeat;
    padding-inline-start: 0.8em;
  }
`;

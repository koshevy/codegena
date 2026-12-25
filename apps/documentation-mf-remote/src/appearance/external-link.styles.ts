import { SquareArrowUpRightExit } from 'lucide-static';

const externalLinkIcon = `url("data:image/svg+xml,${
  encodeURIComponent(SquareArrowUpRightExit)
}")`;

// language=postcss
export const externalLinkCss = `
  & .documentation-sidebar-llms > .menu__link > svg {
    background-color: currentcolor;
    flex-shrink: 0;
    margin-inline: auto 0;
    mask: ${externalLinkIcon} center / contain no-repeat;

    use {
      display: none;
    }
  }

  /* WebKit paints an extra outline when the mask is on a plain inline box. */
  & .theme-doc-markdown a[target='_blank']::after {
    background-color: currentcolor;
    block-size: 0.85em;
    content: '';
    display: inline-block;
    inline-size: 0.85em;
    margin-inline-start: 0.2em;
    mask: ${externalLinkIcon} center / contain no-repeat;
    vertical-align: -0.05em;
  }
`;

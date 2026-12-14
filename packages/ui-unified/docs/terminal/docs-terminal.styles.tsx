import { styled } from '@mui/material/styles';

export const docsTerminalClasses = {
  caption: 'DocsTerminal__caption',
  content: 'DocsTerminal__content',
  cursor: 'DocsTerminal__cursor',
  header: 'DocsTerminal__header',
  output: 'DocsTerminal__output',
  prompt: 'DocsTerminal__prompt',
  promptName: 'DocsTerminal__promptName',
  window: 'DocsTerminal__window',
} as const;

// language=postcss
export const DocsTerminalStyles = styled('figure')(({ theme }) => `
  & {
    margin: 0 0 var(--ifm-leading, 1.25rem);
  }

  .${docsTerminalClasses.window} {
    background: ${theme.palette.background.paper};
    border: 1px solid ${theme.palette.divider};
    border-radius: 0.5rem;
    color: ${theme.palette.text.primary};
    overflow: hidden;
  }

  .${docsTerminalClasses.header} {
    align-items: center;
    border-bottom: 1px solid ${theme.palette.divider};
    display: flex;
    font-size: 0.875rem;
    gap: 0.5rem;
    padding: 0.5rem 0.75rem;
  }

  .${docsTerminalClasses.content} {
    /*
     * The web font has no box-drawing characters, so they came from a fallback
     * font with another width, and the greeting frame went out of line.
     * These system fonts have all of them at the same width.
     */
    font-family: Menlo, Monaco, Consolas, 'DejaVu Sans Mono', 'Courier New', monospace;
    font-size: 0.75rem;
    line-height: 1.25;
    overflow-x: auto;
    padding: 0.75rem;
  }

  .${docsTerminalClasses.prompt} {
    overflow-wrap: anywhere;
  }

  .${docsTerminalClasses.promptName} {
    color: ${theme.palette.info.dark};
  }

  .${docsTerminalClasses.cursor} {
    background: ${theme.palette.text.primary};
    display: inline-block;
    height: 1em;
    vertical-align: -0.15em;
    width: 0.55em;
  }

  .${docsTerminalClasses.output} {
    background: none;
    border: 0;
    color: inherit;
    font: inherit;
    margin: 0.4rem 0 0;
    overflow: visible;
    padding: 0;
    width: max-content;
  }

  .${docsTerminalClasses.caption} {
    color: ${theme.palette.text.secondary};
    font-size: 0.875rem;
    margin-top: 0.5rem;
  }

  .ansi-yellow-fg {
    color: ${theme.palette.warning.main};
  }

  .ansi-blue-fg {
    color: ${theme.palette.info.dark};
  }

  .ansi-bright-cyan-bg {
    background-color: ${theme.palette.info.dark};
  }

  .ansi-bright-magenta-fg {
    color: ${theme.palette.secondary.main};
  }

  .ansi-bright-black-fg {
    color: ${theme.palette.text.disabled};
  }

  .ansi-white-fg {
    color: ${theme.palette.text.primary};
  }

  .ansi-bold {
    font-weight: 700;
  }

  .ansi-dim {
    opacity: 0.5;
  }
`);

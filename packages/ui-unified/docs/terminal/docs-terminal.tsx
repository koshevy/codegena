import { SquareTerminal } from 'lucide-react';
import { type ReactElement, useMemo } from 'react';

import type { DocsTerminalProps } from './docs-terminal.props';
import { docsTerminalClasses, DocsTerminalStyles } from './docs-terminal.styles';
import { parseAnsi } from './parse-ansi';

/**
 * A terminal window that shows a command and what it printed.
 * It is an illustration, not a live session.
 */
export function DocsTerminal({
  caption,
  command,
  output,
  prompt = 'me@laptop my-app %',
  title = 'codegena — terminal',
}: DocsTerminalProps): ReactElement {
  const segments = useMemo(() => parseAnsi(output ?? ''), [output]);

  const renderedSegments = segments.map(({ classNames, text }, index) => (
    <span
      className={classNames.join(' ') || undefined}
      // Segments never change order, so their position is a stable key.
      // eslint-disable-next-line react/no-array-index-key
      key={index}
    >
      {text}
    </span>
  ));

  const renderedOutput = segments.length > 0 && (
    <pre className={docsTerminalClasses.output}>{renderedSegments}</pre>
  );

  const renderedCaption = caption && (
    <figcaption className={docsTerminalClasses.caption}>{caption}</figcaption>
  );

  return (
    <DocsTerminalStyles>
      <div className={docsTerminalClasses.window}>
        <div className={docsTerminalClasses.header}>
          <SquareTerminal
            aria-hidden
            size={16}
            strokeWidth={1.5}
          />
          {title}
        </div>
        <div
          aria-label={`Terminal output of ${command}`}
          className={docsTerminalClasses.content}
          role="region"
          tabIndex={0}
        >
          <div className={docsTerminalClasses.prompt}>
            <span className={docsTerminalClasses.promptName}>{prompt}</span>
            {' '}
            {command}
          </div>
          {renderedOutput}
          <div className={docsTerminalClasses.prompt}>
            <span className={docsTerminalClasses.promptName}>{prompt}</span>
            {' '}
            <span
              aria-hidden
              className={docsTerminalClasses.cursor}
            />
          </div>
        </div>
      </div>
      {renderedCaption}
    </DocsTerminalStyles>
  );
}

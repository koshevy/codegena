import { ThemedScrollAreaStyles } from '@codegena/ui-unified/scrolling';
import '@fontsource/ubuntu-mono/400.css';
import useMediaQuery from '@mui/material/useMediaQuery';
import clsx from 'clsx';
import { SquareTerminal } from 'lucide-react';
import { type ReactElement, useCallback } from 'react';

import { getTerminalImitatorFrame } from './get-terminal-imitator-frame';
import { TerminalImitatorBody } from './terminal-imitator-body';
import type { TerminalImitatorProps } from './terminal-imitator.props';
import {
  terminalImitatorClasses,
  TerminalImitatorStyles,
  TerminalPreviewStyles,
} from './terminal-imitator.styles';
import { useTerminalImitatorViewport } from './use-terminal-imitator-viewport';
import { IllustrationCaption } from '../illustration-caption';

/**
 * Illustrates the CLI's command, greeting, and diagnostics in sequence.
 */
export function TerminalImitator({
  command,
  greeting,
  outputs,
  progressPercent,
  prompt,
}: TerminalImitatorProps): ReactElement {
  const isNarrow = useMediaQuery('(max-width: 700px)');

  const frame = getTerminalImitatorFrame(
    command,
    outputs.length,
    progressPercent,
  );

  const {
    contentRef,
    handleScroll,
    scrollHostRef,
  } = useTerminalImitatorViewport(frame);

  const renderOutput = useCallback((canOpenPreview: boolean): ReactElement => (
    <div
      aria-label="Simulated CLI output"
      className={terminalImitatorClasses.content}
      onScroll={handleScroll}
      ref={contentRef}
      role="region"
      tabIndex={canOpenPreview ? undefined : 0}
    >
      <TerminalImitatorBody
        frame={frame}
        greeting={greeting}
        outputs={outputs}
        prompt={prompt}
      />
    </div>
  ), [
    contentRef,
    frame,
    greeting,
    handleScroll,
    outputs,
    prompt,
  ]);

  const renderedIcon = (
    <SquareTerminal
      aria-hidden
      size={16}
      strokeWidth={1.5}
    />
  );
  const className = clsx({ [terminalImitatorClasses.mobile]: isNarrow });

  return (
    <TerminalImitatorStyles
      aria-label="CLI terminal illustration"
      className={className}
      role="region"
    >
      <TerminalPreviewStyles
        classes={terminalImitatorClasses}
        dialogLabel="CLI terminal output"
        icon={renderedIcon}
        isNarrow={isNarrow}
        name="codegena — terminal"
        scrollportSelector={`.${terminalImitatorClasses.content}`}
        toggleLabel="CLI terminal"
        viewportComponent={ThemedScrollAreaStyles}
        viewportRef={scrollHostRef}
      >
        {renderOutput}
      </TerminalPreviewStyles>
      <IllustrationCaption className={terminalImitatorClasses.caption}>
        This is an artistic terminal preview, not a live session. Replace the
        sample path and run the CLI in your terminal, or ask your AI assistant
        to run it for you.
      </IllustrationCaption>
    </TerminalImitatorStyles>
  );
}

import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import IconButton from '@mui/material/IconButton';
import InputBase from '@mui/material/InputBase';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { Copy } from 'lucide-react';
import type { ReactElement } from 'react';
import { useCallback } from 'react';

import {
  promptClasses,
  PromptStyles,
} from './prompt.styles';

const prompt = `Read https://codegena.dev/llms.txt.
Then use oas3ts to generate TypeScript types from the 'onepassword-connect' example.
Also show graph in web UI and tell me how can I use Codegena to improve my productivity.`;

/**
 * Read-only prompt shown after the hero intro finishes.
 */
export function Prompt(): ReactElement {
  const handleCopy = useCallback(async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(prompt);
    }
    catch (error) {
      console.error('Could not copy the prompt to the clipboard.', error);
    }
  }, []);

  const renderedHeading = (
    <Typography
      className={promptClasses.heading}
      component="h2"
    >
      <AutoAwesomeIcon
        aria-hidden
        fontSize="small"
      />
      Prompt for your AI assistant
    </Typography>
  );

  return (
    <PromptStyles elevation={0}>
      {renderedHeading}
      <InputBase
        className={promptClasses.input}
        inputProps={{ 'aria-label': 'Prompt to copy into your AI assistant' }}
        multiline
        readOnly
        value={prompt}
      />
      <div
        className={promptClasses.actions}
      >
        <Tooltip title="Copy prompt to clipboard">
          <IconButton
            aria-label="Copy prompt to clipboard"
            color="secondary"
            onClick={handleCopy}
            size="small"
          >
            <Copy
              aria-hidden
              size={16}
            />
          </IconButton>
        </Tooltip>
      </div>
    </PromptStyles>
  );
}

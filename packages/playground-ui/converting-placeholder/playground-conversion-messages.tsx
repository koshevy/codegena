import Typography from '@mui/material/Typography';
import { type ReactElement, useEffect, useState } from 'react';

import { playgroundConvertingPlaceholderClasses }
  from './playground-converting-placeholder.styles';

const conversionMessages = [
  'Specification conversion has started',
  'Conversion runs entirely in your browser',
  'It works like the CLI, without a server or cloud service',
  'I’m building a fully indexed graph of data types and sources',
  'How long this takes depends on your device’s speed and workload',
  'The goal is to show that Codegena works in any environment',
  'You can use the same tools in a browser, a terminal, or an IDE',
  'Thanks for your patience. It should be ready soon.',
  'This is taking a little longer than expected',
  'It’s a complex job. I think you’ll like the result.',
  'You’ll be able to navigate between connected data types and their schemas',
  'I’m still working on it. Thanks for bearing with me a little longer.',
];

export function PlaygroundConversionMessages(): ReactElement {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    if (messageIndex === conversionMessages.length - 1) {
      return;
    }

    const timer = window.setTimeout(() => setMessageIndex(messageIndex + 1), 6000);

    return () => window.clearTimeout(timer);
  }, [messageIndex]);

  return (
    <Typography
      aria-live="off"
      className={playgroundConvertingPlaceholderClasses.message}
      variant="body2"
    >
      {conversionMessages[messageIndex]}
    </Typography>
  );
}

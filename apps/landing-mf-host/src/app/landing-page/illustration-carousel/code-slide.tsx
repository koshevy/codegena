import { GeneratedCodeEditor } from '@codegena/ui-unified/code-editor-minimal';
import type { ReactElement } from 'react';

import type { IllustrationCodeSlide } from './illustration-slide';

interface CodeSlideProps {
  highlightActiveLine: boolean;
  slide: IllustrationCodeSlide;
}

export function CodeSlide({ highlightActiveLine, slide }: CodeSlideProps): ReactElement {
  const ariaLabel = `Generated code editor for ${slide.fileName}`;

  return (
    <GeneratedCodeEditor
      ariaLabel={ariaLabel}
      height="var(--landing-code-scrollport-height, 100%)"
      highlightActiveLine={highlightActiveLine}
      value={slide.source}
    />
  );
}

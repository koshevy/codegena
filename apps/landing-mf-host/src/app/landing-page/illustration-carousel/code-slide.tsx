import { GeneratedCodeEditor } from '@codegena/ui-unified/code-editor-minimal';
import type { ReactElement } from 'react';

import type { IllustrationCodeSlide } from './illustration-slide';

interface CodeSlideProps {
  slide: IllustrationCodeSlide;
}

export function CodeSlide({ slide }: CodeSlideProps): ReactElement {
  const ariaLabel = `Generated code editor for ${slide.fileName}`;

  return (
    <GeneratedCodeEditor
      ariaLabel={ariaLabel}
      height="var(--landing-code-scrollport-height, 100%)"
      value={slide.source}
    />
  );
}

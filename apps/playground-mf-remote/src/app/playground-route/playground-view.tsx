import {
  type PlaygroundAppearance,
  PlaygroundAppearanceProvider,
} from '@codegena/playground-ui/appearance';
import CssBaseline from '@mui/material/CssBaseline';
import type { ReactElement } from 'react';

import { SpecificationPlayground } from './specification-playground';
import type { ConvertedSpecification } from '../../services/specification';

export interface PlaygroundViewProps {
  appearance: PlaygroundAppearance;
  hideHeaderGithubIcon?: boolean;
  hideHeaderThemeOptionsButton?: boolean;
  onSandwichButtonClick: () => void;
  specification: ConvertedSpecification;
}

/**
 * Render a converted specification inside the embedding app's router.
 */
export function PlaygroundView({
  appearance,
  hideHeaderGithubIcon,
  hideHeaderThemeOptionsButton,
  onSandwichButtonClick,
  specification,
}: PlaygroundViewProps): ReactElement {
  return (
    <PlaygroundAppearanceProvider {...appearance}>
      <CssBaseline />
      <SpecificationPlayground
        hideHeaderGithubIcon={hideHeaderGithubIcon}
        hideHeaderThemeOptionsButton={hideHeaderThemeOptionsButton}
        onSandwichButtonClick={onSandwichButtonClick}
        specification={specification}
      />
    </PlaygroundAppearanceProvider>
  );
}

export { initializeMonaco } from '@codegena/ui-unified/monaco-bootstrap';

import {
  type PlaygroundAppearance,
  PlaygroundAppearanceProvider,
} from '@codegena/playground-ui/appearance';
import type { PlaygroundProps } from '@codegena/playground-ui/playground';
import CssBaseline from '@mui/material/CssBaseline';
import type { ReactElement } from 'react';

import { SpecificationPlayground } from './specification-playground';
import type { ConvertedSpecification } from '../../services/specification';

export interface PlaygroundViewProps {
  appearance: PlaygroundAppearance;
  hideHeaderGithubIcon?: boolean;
  hideHeaderThemeOptionsButton?: boolean;
  homeLink?: PlaygroundProps['homeLink'];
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
  homeLink,
  onSandwichButtonClick,
  specification,
}: PlaygroundViewProps): ReactElement {
  return (
    <PlaygroundAppearanceProvider {...appearance}>
      <CssBaseline />
      <SpecificationPlayground
        hideHeaderGithubIcon={hideHeaderGithubIcon}
        hideHeaderThemeOptionsButton={hideHeaderThemeOptionsButton}
        homeLink={homeLink}
        onSandwichButtonClick={onSandwichButtonClick}
        specification={specification}
      />
    </PlaygroundAppearanceProvider>
  );
}

export { initializeMonaco } from '@codegena/ui-unified/monaco-bootstrap';

import { NotistackNotificationProvider } from '@codegena/notification-ui-notistack';
import { Playground, type PlaygroundProps } from '@codegena/playground-ui/playground';
import type { ReactElement } from 'react';

import type { ConvertedSpecification } from '../../services/specification';

export interface SpecificationPlaygroundProps {
  hideHeaderGithubIcon?: boolean;
  hideHeaderThemeOptionsButton?: boolean;
  homeLink?: PlaygroundProps['homeLink'];
  onSandwichButtonClick?: () => void;
  specification: ConvertedSpecification;
}

export function SpecificationPlayground({
  hideHeaderGithubIcon,
  hideHeaderThemeOptionsButton,
  homeLink,
  onSandwichButtonClick,
  specification,
}: SpecificationPlaygroundProps): ReactElement {
  return (
    <Playground
      graph={specification.graph}
      hideHeaderGithubIcon={hideHeaderGithubIcon}
      hideHeaderThemeOptionsButton={hideHeaderThemeOptionsButton}
      notificationProvider={NotistackNotificationProvider}
      homeLink={homeLink}
      onSandwichButtonClick={onSandwichButtonClick}
      sourceFileId={specification.sourceFileId}
      sourceSchemaText={specification.sourceSchemaText}
    />
  );
}

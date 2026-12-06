import { PlaygroundConvertingPlaceholder }
  from '@codegena/playground-ui/converting-placeholder';
import type { ReactElement } from 'react';
import { Outlet, useNavigation } from 'react-router-dom';

import { ApplicationLayoutStyles } from './application-layout.styles';

export function ApplicationLayout(): ReactElement {
  const navigation = useNavigation();

  const renderedContent = navigation.state === 'loading'
    ? <PlaygroundConvertingPlaceholder />
    : <Outlet />;

  return (
    <ApplicationLayoutStyles aria-label="Specification playground">
      {renderedContent}
    </ApplicationLayoutStyles>
  );
}

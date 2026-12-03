import {
  PlaygroundConvertingPlaceholder as ConvertingPlaceholder,
} from '@codegena/playground-ui/converting-placeholder';
import type { ReactElement } from 'react';

import { SafariPlaygroundSurface } from '../playground-safari-surface';

export function PlaygroundConvertingPlaceholder(): ReactElement {
  return (
    <>
      <SafariPlaygroundSurface />
      <ConvertingPlaceholder />
      <div
        aria-hidden
        data-playground-toolbar-paint
        hidden
      />
    </>
  );
}

import { DevModeEnvContext } from '@codegena/util-dev-mode';
import { Mouse } from 'lucide-react';
import { type ReactElement, useContext } from 'react';

import { ScrollMouseStyles } from './scroll-mouse.styles';

const staticWheelOnWebKit = {
  '@supports (-webkit-touch-callout: none)': {
    '& path': { animation: 'none' },
  },
};

export function ScrollMouse(): ReactElement {
  const { isTestingMode } = useContext(DevModeEnvContext);

  return (
    <ScrollMouseStyles
      aria-hidden
      component="span"
      sx={isTestingMode ? staticWheelOnWebKit : undefined}
    >
      <Mouse
        size={20}
        strokeWidth={1.5}
      />
    </ScrollMouseStyles>
  );
}

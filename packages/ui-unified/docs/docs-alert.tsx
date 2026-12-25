import type { AlertProps } from '@mui/material/Alert';
import type { ReactElement } from 'react';

import type { DocsAlertColor } from './docs-alert-color';
import type { DocsAlertSeverity } from './docs-alert-severity';
import { DocsAlertStyles } from './docs-alert.styles';
import { getDefaultIcon } from './get-default-icon';

export interface DocsAlertProps extends Omit<AlertProps, 'color' | 'severity'> {
  color?: DocsAlertColor;
  severity?: DocsAlertSeverity;
}

export function DocsAlert({
  color,
  icon,
  severity = 'info',
  ...alertProps
}: DocsAlertProps): ReactElement {
  return (
    <DocsAlertStyles
      {...alertProps}
      icon={icon ?? getDefaultIcon(severity)}
      severity={severity === 'secondary' ? 'info' : severity}
      tone={color ?? severity}
    />
  );
}

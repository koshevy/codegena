import { styled } from '@mui/material/styles';

import type { ComparisonStatusValue } from './comparison-status.props';

/**
 * Lets a parent, such as a table cell, style itself by the status inside it.
 */
export const comparisonStatusClasses: Record<ComparisonStatusValue, string> = {
  error: 'comparison-status-error',
  incompletely: 'comparison-status-incompletely',
  notSupported: 'comparison-status-not-supported',
  supported: 'comparison-status-supported',
};

// language=postcss
export const ComparisonStatusStyles = styled('span')(({ theme }) => `
  & {
    display: inline-flex;
    font-size: 1.2em;
    line-height: 1;
    vertical-align: -0.18em;
  }

  /* Keep the verdict in the cell text without widening the icon column. */
  & > span {
    height: 0;
    overflow: hidden;
    width: 0;
  }

  &.${comparisonStatusClasses.supported} {
    color: ${theme.palette.success.main};
  }

  &.${comparisonStatusClasses.incompletely} {
    color: ${theme.palette.warning.main};
  }

  &.${comparisonStatusClasses.error},
  &.${comparisonStatusClasses.notSupported} {
    color: ${theme.palette.error.main};
  }
`);

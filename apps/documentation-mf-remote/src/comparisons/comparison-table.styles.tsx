import { comparisonStatusClasses } from '@codegena/ui-unified/docs';
import { alpha, styled } from '@mui/material/styles';

const statusClassSelector = Object.values(comparisonStatusClasses)
  .map((className) => `.${className}`)
  .join(', ');

/**
 * Colors the cells with a status and keeps each cell of a wide table on one line,
 * so the table scrolls sideways instead of squeezing its columns.
 */
// language=postcss
export const ComparisonTableStyles = styled('div')(({ theme }) => `
  & th,
  & td {
    white-space: nowrap;
  }

  & td:has(:is(${statusClassSelector})) {
    text-align: center;
  }

  & td:has(.${comparisonStatusClasses.supported}) {
    background-color: ${alpha(theme.palette.success.light, 0.1)};
  }

  & td:has(.${comparisonStatusClasses.incompletely}) {
    background-color: ${alpha(theme.palette.warning.light, 0.1)};
  }

  & td:has(.${comparisonStatusClasses.error}),
  & td:has(.${comparisonStatusClasses.notSupported}) {
    background-color: ${alpha(theme.palette.error.light, 0.1)};
  }
`);

import { styled } from '@mui/material/styles';

// language=postcss
export const GanttDateCellStyles = styled('div')(({ theme }) => `
  & {
    overflow: hidden;
    padding-inline-end: 0.75rem;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &[data-kind='overdue'] {
    color: ${theme.palette.error.main};
  }

  &[data-kind='open-ended'],
  &[data-kind='undated'] {
    color: ${theme.palette.text.secondary};
  }
`);

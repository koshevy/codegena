import { styled } from '@mui/material/styles';

// language=postcss
export const GanttNameCellStyles = styled('div')(`
  & {
    align-items: center;
    display: flex;
    min-width: 0;
    scroll-margin-top: 6rem;
  }
`);

// language=postcss
export const GanttTaskLabelStyles = styled('span')(`
  & {
    margin-inline-start: 1.25rem;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  button + & {
    margin-inline-start: 0;
  }
`);

// language=postcss
export const GanttExpanderStyles = styled('button')(({ theme }) => `
  & {
    background: none;
    border: 0;
    color: ${theme.palette.text.secondary};
    cursor: pointer;
    display: inline-block;
    font: inherit;
    margin-inline-end: 0.25rem;
    padding: 0;
    width: 1rem;
  }
`);

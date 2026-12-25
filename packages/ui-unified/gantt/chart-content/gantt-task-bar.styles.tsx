import { styled } from '@mui/material/styles';

// language=postcss
export const GanttTaskBarStyles = styled('span')(({ theme }) => `
  & {
    --gantt-planned-fill: ${theme.palette.info.main};

    background: var(--gantt-planned-fill);
    border-radius: 6px;
    height: 17px;
    inset-inline: 0;
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
  }

  &[data-milestone='true'] {
    inset-inline: 50% auto;
    transform: translate(-50%, -50%);
    width: 17px;
  }

  &[data-kind='group'] {
    --gantt-planned-fill: ${theme.palette.secondary.main};
  }

  &[data-kind='open-ended'] {
    background: linear-gradient(to right, var(--gantt-planned-fill), transparent);
  }

  &[data-kind='overdue'] {
    background: ${theme.palette.error.main};
  }

  &[data-delayed='true'] {
    background: linear-gradient(
      to right,
      var(--gantt-planned-fill) var(--gantt-planned-share),
      ${theme.palette.error.main} var(--gantt-planned-share)
    );
  }
`);

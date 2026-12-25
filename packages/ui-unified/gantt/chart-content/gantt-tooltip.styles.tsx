import { styled } from '@mui/material/styles';

// language=postcss
export const GanttTooltipStyles = styled('div')(({ theme }) => `
  & {
    background: ${theme.palette.background.paper};
    border: 1px solid ${theme.palette.divider};
    border-radius: ${theme.shape.borderRadius}px;
    box-shadow: ${theme.shadows[4]};
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    padding: 0.5rem 0.75rem;
  }
`);

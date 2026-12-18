import type { IScaleConfig } from '@svar-ui/react-gantt';

export const ganttMonthWidth = 108;
export const ganttRowHeight = 34;
export const ganttScaleHeight = 26;

const monthFormat = new Intl.DateTimeFormat('en-GB', { month: 'long' });
const yearFormat = new Intl.DateTimeFormat('en-GB', { year: 'numeric' });

export const ganttScales: IScaleConfig[] = [
  { unit: 'year', step: 1, format: (date) => yearFormat.format(date) },
  { unit: 'month', step: 1, format: (date) => monthFormat.format(date) },
];

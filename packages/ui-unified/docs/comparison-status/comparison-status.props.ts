export type ComparisonStatusValue
  = | 'error'
    | 'incompletely'
    | 'notSupported'
    | 'supported';

export interface ComparisonStatusProps {
  status: ComparisonStatusValue;
  isTableVerdict?: boolean;
}

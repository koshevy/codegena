import type { ReactNode } from 'react';

export interface AnalyticsConfig {
  errorReportingDsn?: string;
  sectionTrackingId?: string;
}

export interface AnalyticsProviderProps {
  children?: ReactNode;
  config?: AnalyticsConfig;
}

import type { ComponentPropsWithRef, ComponentType, ReactNode, Ref } from 'react';

export interface PeelPreviewProps {
  actions?: ReactNode;
  children: ReactNode | ((canOpenPreview: boolean) => ReactNode);
  classes: {
    header: string;
    viewport: string;
    window: string;
  };
  className?: string;
  codeLineCount?: number;
  dialogLabel: string;
  icon: ReactNode;
  isNarrow: boolean;
  name: string;
  scrollportSelector: string;
  toggleLabel: string;
  viewportComponent?: 'div' | ComponentType<ComponentPropsWithRef<'div'>>;
  viewportRef: Ref<HTMLDivElement>;
}

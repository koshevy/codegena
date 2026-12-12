import { SunMoon } from 'lucide-react';
import type { ReactElement } from 'react';

export function ThemeModeMenuIcon(): ReactElement {
  return (
    <SunMoon
      aria-hidden
      size={20}
      strokeWidth={1.5}
    />
  );
}

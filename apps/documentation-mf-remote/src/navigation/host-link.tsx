import type { ReactElement, ReactNode } from 'react';

import { useHostLink } from './use-host-link';

interface HostLinkProps {
  children: ReactNode;
  path: string;
}

/**
 * A link to a page of the host site, outside the documentation,
 * such as the Playground.
 */
export function HostLink({ children, path }: HostLinkProps): ReactElement {
  const handleClick = useHostLink(path);

  return (
    <a
      href={path}
      onClick={handleClick}
    >
      {children}
    </a>
  );
}

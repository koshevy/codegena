import { CodegenaWordmark } from '@codegena/ui-unified/branding';
import Link from '@mui/material/Link';
import type { ReactElement } from 'react';

import { NavbarLogoVersion } from './navbar-logo.styles';
import { useHostLink } from '../use-host-link';

export function NavbarLogo(): ReactElement {
  const handleClick = useHostLink('/');

  return (
    <Link
      aria-label="Codegena home"
      className="navbar__brand"
      href="/"
      onClick={handleClick}
      underline="none"
    >
      <CodegenaWordmark />
      <NavbarLogoVersion>v4</NavbarLogoVersion>
    </Link>
  );
}

import Link from '@docusaurus/core/lib/client/exports/Link';
import type { ReactElement } from 'react';

export default function HomeBreadcrumb(): ReactElement {
  return (
    <li className="breadcrumbs__item">
      <Link
        className="breadcrumbs__link"
        to="/"
      >
        Home
      </Link>
    </li>
  );
}

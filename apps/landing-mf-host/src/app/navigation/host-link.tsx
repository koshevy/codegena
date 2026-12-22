import { type AnchorHTMLAttributes, type ReactElement, useCallback } from 'react';
import { useLinkClickHandler, useOutletContext } from 'react-router-dom';

import type { LandingPageOutletContext } from '../landing-page';

/**
 * Keep internal page links in the host router; preserve native hash and external links.
 */
export function HostLink({
  children,
  href = '#',
  onClick,
  target,
  ...props
}: AnchorHTMLAttributes<HTMLAnchorElement>): ReactElement {
  const navigate = useLinkClickHandler<HTMLAnchorElement>(href, { target });
  const outlet = useOutletContext<LandingPageOutletContext | null>();

  // Let the browser open static Docs without caching a pending router navigation.
  // Section links also need native navigation to preserve their fragments.
  const isDocsLink = href === '/docs' || href.startsWith('/docs/');
  const isDocumentLink = isDocsLink && (outlet?.hasStaticDocs || href.includes('#'));
  const isHostPath = href.startsWith('/') && !isDocumentLink;

  const handleClick = useCallback<NonNullable<typeof onClick>>((event): void => {
    onClick?.(event);

    const hasToNavigate = isHostPath && !event.defaultPrevented;

    if (hasToNavigate) {
      navigate(event);
    }
  }, [
    isHostPath,
    navigate,
    onClick,
  ]);

  return (
    <a
      {...props}
      href={href}
      onClick={handleClick}
      target={target}
    >
      {children}
    </a>
  );
}

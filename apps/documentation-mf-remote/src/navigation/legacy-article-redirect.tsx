import Head from '@docusaurus/core/lib/client/exports/Head';
import Link from '@docusaurus/core/lib/client/exports/Link';
import { Redirect, useLocation } from '@docusaurus/core/lib/client/exports/router';
import useIsBrowser from '@docusaurus/core/lib/client/exports/useIsBrowser';
import { createPath, parsePath } from 'history';
import type { ReactElement } from 'react';

export default function LegacyArticleRedirect({
  destination,
}: { destination: string }): ReactElement {
  const isBrowser = useIsBrowser();
  const { hash, search } = useLocation();
  const article = parsePath(destination);
  const target = createPath({ ...article, search, hash: article.hash || hash });

  const renderedRedirect = isBrowser ? <Redirect to={target} /> : null;

  return (
    <>
      <Head>
        <meta
          content="noindex"
          name="robots"
        />
      </Head>
      {renderedRedirect}
      <Link to={target}>Open this article at its new address</Link>
    </>
  );
}

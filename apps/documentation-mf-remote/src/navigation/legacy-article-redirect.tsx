import Head from '@docusaurus/core/lib/client/exports/Head';
import Link from '@docusaurus/core/lib/client/exports/Link';
import { useHistory, useLocation } from '@docusaurus/core/lib/client/exports/router';
import { type ReactElement, useEffect } from 'react';

export default function LegacyArticleRedirect({
  destination,
}: { destination: string }): ReactElement {
  const history = useHistory();
  const { hash, search } = useLocation();
  const target = `${destination}${search}${hash}`;

  useEffect(() => {
    history.replace(target);
  }, [history, target]);

  return (
    <>
      <Head>
        <meta
          content="noindex"
          name="robots"
        />
      </Head>
      <Link to={target}>Open this article at its new address</Link>
    </>
  );
}

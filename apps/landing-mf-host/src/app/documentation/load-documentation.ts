import { type LoaderFunctionArgs, redirectDocument } from 'react-router-dom';

export type DocumentationRemoteModule = typeof import('documentation-mf-remote/App');
export type LoadDocumentationRemote = () => Promise<DocumentationRemoteModule>;

// The same production client shell can be served by Hono for a direct Playground
// request or by a static SPA host that embeds Docs. Only this entry needs a probe.
async function hasStaticArticle(request: Request): Promise<boolean> {
  try {
    const response = await fetch(request.url, {
      method: 'HEAD',
      signal: request.signal,
    });

    return response.headers.get('X-Codegena-Docs') === 'static';
  }
  catch {
    request.signal.throwIfAborted();

    return false;
  }
}

/**
 * Preload the requested article before mounting Docusaurus's browser router.
 */
export function createDocumentationLoader(
  loadDocumentation: LoadDocumentationRemote,
  shouldCheckStaticDocs = false,
): (args: LoaderFunctionArgs) => Promise<DocumentationRemoteModule | Response> {
  return async ({ params, request }) => {
    const isStatic = shouldCheckStaticDocs && await hasStaticArticle(request);

    if (isStatic) {
      return redirectDocument(request.url);
    }

    const remote = await loadDocumentation();

    request.signal.throwIfAborted();
    await remote.initializeDocumentation(`/${params['*'] ?? ''}`);
    request.signal.throwIfAborted();

    return remote;
  };
}

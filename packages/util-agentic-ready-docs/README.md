# @codegena/util-agentic-ready-docs

Convert static HTML to Markdown without running page scripts. LinkeDOM parses
the HTML, Mozilla Readability extracts the article, and Turndown converts it
to Markdown with GitHub Flavored Markdown tables.

## Usage

Requires Node.js 22.2 or later.

```sh
npx @codegena/util-agentic-ready-docs@v4-latest ./site ./markdown '**/index.html' \
  --base-path /assets/md/
```

The glob is relative to the source directory and defaults to `**/*.html`.
Quote it so the shell passes it unchanged. For example, `site/guide/index.html`
becomes `markdown/guide/index.md`. Existing Markdown at the same path is replaced.

```js
import { convertDocs } from '@codegena/util-agentic-ready-docs';

await convertDocs('./site', './markdown', '**/index.html', { basePath: '/assets/md/' });
```

Use `--base-path` to point internal article links to the public Markdown
directory. A link to `/guide#install` becomes `/assets/md/guide/index.md#install`.
Omit the option to keep the original links.

For a site mounted at `/docs/`, pass `--site-path /docs/ --base-path /docs/assets/md/`.
The library accepts the same paths as `sitePath` and `basePath`. Only links to
matched HTML files change. External URLs, downloads and local fragments stay intact.

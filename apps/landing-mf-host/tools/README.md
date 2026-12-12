# Landing demo assets

## GitHub search graph

The landing search demo loads `src/assets/github-search-graph.json` only when
opened. This static graph comes from the shared
[GitHub OpenAPI specification](../../../packages/oas3-example-specs/specifications/oas3-api-github-com.json).
It includes generated files, directories, declarations, relationships, and
conversion warnings. Visitor AST objects are removed because search does not
use them.

Regenerate it from the repository root after changing the visitor or graph
converter:

```bash
npm exec -- ts-node --project apps/landing-mf-host/tsconfig.json \
  --eval "require('./apps/landing-mf-host/tools/generate-github-search-graph.ts')"
```

## Terminal greeting

The terminal demo embeds the colored greeting in [cli-greeting.json](../src/app/landing-page/cli/cli-greeting.json).
Its test compares the displayed text with the CLI library's current output.
To refresh it after changing the greeting, run from the repository root:

```bash
npm exec -- nx build oas3-visitor-typescript
node --input-type=module <<'JS'
import { writeFile } from 'node:fs/promises';
import { createGreeting } from './dist/oas3-visitor-typescript/greeting.esm.js';

const asset = 'apps/landing-mf-host/src/app/landing-page/cli/cli-greeting.json';
const lines = createGreeting(true).split('\n');
await writeFile(asset, JSON.stringify(lines, null, 2) + '\n');
JS
```

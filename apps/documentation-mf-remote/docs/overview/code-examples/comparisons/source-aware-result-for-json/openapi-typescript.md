```typescript
import { readFile } from 'node:fs/promises';

import openapiTS from 'openapi-typescript';

const nodes = await openapiTS(await readFile('openapi.json', 'utf8'));

nodes.forEach(({ pos, end }) => {
  console.log(pos, end);
});
// -1 -1, five times
```

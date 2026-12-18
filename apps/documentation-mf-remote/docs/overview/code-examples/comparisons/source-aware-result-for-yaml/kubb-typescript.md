```typescript
import { readFile } from 'node:fs/promises';

import { adapterOas } from '@kubb/adapter-oas';
import { pluginTs } from '@kubb/plugin-ts';
import { createKubb } from 'kubb';

const source = await readFile('openapi.yaml', 'utf8');
const { files } = await createKubb({
  input: 'openapi.yaml',
  output: { path: 'generated' },
  plugins: [pluginTs()],
}).build();

files.flatMap(({ sources }) => sources).forEach(({ name, pointer = '' }) => {
  const place = adapterOas().locate?.(source, { kind: 'document', pointer });

  console.log(name, pointer, place);
});
// User #/components/schemas/User { start: 319, end: 323 }
// UserRole #/components/schemas/UserRole { start: 560, end: 568 }
```

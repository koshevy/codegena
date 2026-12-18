```typescript
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

import { jsonSchemaToTypescript } from '@codegena/oas3-typescript';

const groups = await jsonSchemaToTypescript({
  srcFilePath: 'specs/api.json',
  mode: 'separateFiles',
});

await Promise.all(groups.map(async (group) => {
  const outputPath = join('src/generated', group.fileName);

  await mkdir(dirname(outputPath), { recursive: true });
  await writeFile(outputPath, `${await group.toString()}\n`);
}));
```

```typescript
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

import { jsonSchemaToTypescript } from '@codegena/oas3-typescript';
import AjvValidators from '@codegena/oas3-typescript-plugin-ajv';

const groups = await jsonSchemaToTypescript(
  {
    srcFilePath: 'specs/api.json',
    mode: 'separateFiles',
  },
  [new AjvValidators()],
);

await Promise.all(groups.map(async (group) => {
  const outputPath = join('src/generated', group.fileName);

  await mkdir(dirname(outputPath), { recursive: true });
  await writeFile(outputPath, `${await group.toString()}\n`);
}));
```

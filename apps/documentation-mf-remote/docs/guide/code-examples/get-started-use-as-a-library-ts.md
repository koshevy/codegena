```ts
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { jsonSchemaToTypescript } from '@codegena/oas3-typescript';

const files = await jsonSchemaToTypescript({
  srcFilePath: resolve('openapi.json'),
  mode: 'separateFiles',
});

for (const file of files) {
  const path = join('generated', file.fileName);

  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, await file.toString());
}
```

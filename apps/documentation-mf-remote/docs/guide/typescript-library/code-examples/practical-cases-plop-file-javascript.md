```javascript
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

import { jsonSchemaToTypescript } from '@codegena/oas3-typescript';

export default function (
  /** @type {import('plop').NodePlopAPI} */
  plop,
) {
  plop.setActionType('codegena', async ({ spec, outputDirectory }) => {
    const groups = await jsonSchemaToTypescript({
      srcFilePath: spec,
      mode: 'separateFiles',
    });

    await Promise.all(groups.map(async (group) => {
      const outputPath = join(outputDirectory, group.fileName);

      await mkdir(dirname(outputPath), { recursive: true });
      await writeFile(outputPath, `${await group.toString()}\n`);
    }));

    return `${groups.length} files written to ${outputDirectory}`;
  });

  plop.setGenerator('api-types', {
    description: 'Generate TypeScript types from an OpenAPI specification',
    prompts: [
      { type: 'input', name: 'spec', message: 'Specification path', default: 'specs/api.json' },
      { type: 'input', name: 'outputDirectory', message: 'Output folder', default: 'src/generated' },
    ],
    actions: [{ type: 'codegena' }],
  });
}
```

```ts
import { resolve } from 'node:path';
import { jsonSchemaToTypescript } from '@codegena/oas3-typescript';
import AjvValidators from '@codegena/oas3-typescript-plugin-ajv';

const srcFilePath = resolve('openapi.json');

const files = await jsonSchemaToTypescript(
  { srcFilePath, mode: 'separateFiles' },
  [new AjvValidators({ sourceLocation: srcFilePath })],
);
```

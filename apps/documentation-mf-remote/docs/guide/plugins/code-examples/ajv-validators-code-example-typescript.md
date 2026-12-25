```typescript
import { jsonSchemaToTypescript } from '@codegena/oas3-typescript';
import AjvValidators from '@codegena/oas3-typescript-plugin-ajv';

await jsonSchemaToTypescript(
  { srcFilePath: 'specs/api.json', mode: 'separateFiles' },
  [new AjvValidators()],
);
```

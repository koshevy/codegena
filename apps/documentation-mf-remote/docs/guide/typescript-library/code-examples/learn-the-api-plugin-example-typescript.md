```typescript
import { jsonSchemaToTypescript } from '@codegena/oas3-typescript';
import TypescriptTypeguardParserVisitor
  from '@codegena/oas3-typescript-plugin-ajv';

const groups = await jsonSchemaToTypescript(
  { srcFilePath: 'specs/api.json', mode: 'separateFiles' },
  [new TypescriptTypeguardParserVisitor({ sourceLocation: 'specs/api.json' })],
);
// ..., '_ajv-validators/pets/_common/is-pet.ts', ...
```

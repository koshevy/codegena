```typescript
import { jsonSchemaToTypescript } from '@codegena/oas3-typescript';

const files = await jsonSchemaToTypescript(
  { jsoncTextData, srcFileId: 'api.json', mode: 'separateFiles' },
  [new MyVisitor()],
);
```

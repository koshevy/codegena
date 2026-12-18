```typescript
import { jsonSchemaToTypescript } from '@codegena/oas3-typescript';

const response = await fetch('https://example.com/openapi.json');

const groups = await jsonSchemaToTypescript({
  jsoncTextData: await response.text(),
  srcFileId: 'api.json',
  mode: 'singleFile',
});
```

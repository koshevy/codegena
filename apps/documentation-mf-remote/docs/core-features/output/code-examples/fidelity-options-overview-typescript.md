```typescript
import { jsonSchemaToTypescript } from '@codegena/oas3-typescript';

const groups = await jsonSchemaToTypescript({
  jsoncTextData: schemaText,
  srcFileId: 'schema.json',
  mode: 'separateFiles',
  rootSchemaTypeName: 'Schema',
  typescriptVisitorOptions: {
    oneOfMode: 'completeOpposition',
    maxLengthTupleThreshold: 5,
  },
});
```

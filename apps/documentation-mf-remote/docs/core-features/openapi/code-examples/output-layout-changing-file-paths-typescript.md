```typescript
import { jsonSchemaToTypescript } from '@codegena/oas3-typescript';

const files = await jsonSchemaToTypescript({
  jsoncTextData: specText,
  srcFileId: 'commerce.json',
  mode: 'separateFiles',
  typescriptVisitorOptions: {
    transformFilePath: (filePath) => (
      filePath.endsWith('index.ts')
        ? filePath
        : filePath.replace(/\.ts$/, '.types.ts')
    ),
  },
});
```

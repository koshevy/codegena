```typescript
import { jsonSchemaToTypescript } from '@codegena/oas3-typescript';

await jsonSchemaToTypescript({
  srcFilePath: 'user.yaml',
  mode: 'singleFile',
});
// JsonParseError: Error occurred at JSON parsing time with a message:
// Met syntax error when tried to parse JSON tree
// Encountered at:
// user.yaml:1:1
// > 1 | title: User
//     | ^
//   2 | type: object
```

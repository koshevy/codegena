```typescript
import { jsonSchemaToTypescript } from '@codegena/oas3-typescript';

const [file] = await jsonSchemaToTypescript({
  srcFilePath: 'user.json',
  mode: 'singleFile',
});

file.groupedItems.forEach(({ identifierName, transitiveNode }) => {
  const { jsonPath, node, sourceFileId } = transitiveNode.source;

  console.log(identifierName, sourceFileId, jsonPath, node.offset, node.length);
});
// User user.json [] 0 295
// UserRole user.json ['definitions', 'UserRole'] 238 51
```

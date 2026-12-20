```typescript
import { jsonSchemaToTypescript } from '@codegena/oas3-typescript';

const [file] = await jsonSchemaToTypescript({
  srcFilePath: 'user.yaml',
  mode: 'singleFile',
});

file.groupedItems.forEach(({ identifierName, transitiveNode }) => {
  const { jsonPath, node, sourceFileId } = transitiveNode.source;

  console.log(identifierName, sourceFileId, jsonPath, node.offset, node.length);
});
// User user.yaml [] 0 230
// UserRole user.yaml ['definitions', 'UserRole'] 187 43
```

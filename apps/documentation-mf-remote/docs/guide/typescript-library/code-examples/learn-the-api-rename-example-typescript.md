```typescript
const groups = await jsonSchemaToTypescript({
  srcFilePath: 'specs/api.json',
  mode: 'separateFiles',
  typescriptVisitorOptions: {
    transformFilePath: (fileName) => fileName.replace('/_common/', '/models/'),
  },
});
// pets/_common/pet.ts is now pets/models/pet.ts, and its imports follow
```

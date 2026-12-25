```typescript
const groups = await jsonSchemaToTypescript(
  { jsoncTextData, srcFileId: 'api.json', mode: 'separateFiles' },
  [new MyVisitor()],
);
```

```typescript
export type TreeNode = {
  value: string;
  children?: TreeNode[];
}

export type Person = {
  name?: string;
  employer?: Company;
}

export type Company = {
  title?: string;
  employees?: Person[];
}
```

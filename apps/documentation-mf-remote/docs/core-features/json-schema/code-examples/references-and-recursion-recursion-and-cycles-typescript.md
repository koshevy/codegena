```typescript
export interface TreeNode {
  value: string;
  children?: TreeNode[];
}

export interface Person {
  name?: string;
  employer?: Company;
}

export interface Company {
  title?: string;
  employees?: Person[];
}
```

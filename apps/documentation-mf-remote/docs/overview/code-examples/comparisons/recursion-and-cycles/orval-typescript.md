```typescript
export interface TreeNode {
  value: string;
  children?: TreeNode[];
}

export interface Company {
  title?: string;
  employees?: Person[];
}

export interface Person {
  name?: string;
  employer?: Company;
}
```

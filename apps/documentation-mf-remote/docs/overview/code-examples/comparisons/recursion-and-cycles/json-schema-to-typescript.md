```typescript
export interface TreeNode {
  value: string;
  children?: TreeNode[];
  [k: string]: unknown;
}

export interface Person {
  name?: string;
  employer?: Company;
  [k: string]: unknown;
}

export interface Company {
  title?: string;
  employees?: Person[];
  [k: string]: unknown;
}
```

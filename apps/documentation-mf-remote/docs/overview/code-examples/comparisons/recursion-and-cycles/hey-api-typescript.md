```typescript
export type TreeNode = {
    value: string;
    children?: Array<TreeNode>;
};

export type Person = {
    name?: string;
    employer?: Company;
};

export type Company = {
    title?: string;
    employees?: Array<Person>;
};
```

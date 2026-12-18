```typescript
export interface TreeNode {
    /**
     *
     */
    value: string;
    /**
     *
     */
    children?: Array<TreeNode>;
}

export interface Person {
    /**
     *
     */
    name?: string;
    /**
     *
     */
    employer?: Company;
}

export interface Company {
    /**
     *
     */
    title?: string;
    /**
     *
     */
    employees?: Array<Person>;
}
```

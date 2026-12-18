```typescript
export interface PersonElement {
    employer?: Company;
    name?:     string;
    [property: string]: unknown;
}

export interface Company {
    employees?: PersonElement[];
    title?:     string;
    [property: string]: unknown;
}

export interface TreeNode {
    children?: TreeNode[];
    value:     string;
    [property: string]: unknown;
}
```

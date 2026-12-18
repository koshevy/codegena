```typescript
export interface components {
    schemas: {
        TreeNode: {
            value: string;
            children?: components["schemas"]["TreeNode"][];
        };
        Person: {
            name?: string;
            employer?: components["schemas"]["Company"];
        };
        Company: {
            title?: string;
            employees?: components["schemas"]["Person"][];
        };
    };
}
```

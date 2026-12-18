```typescript
export interface components {
    schemas: {
        /** User */
        User: {
            id: string;
            role: components["schemas"]["UserRole"];
        };
        UserRole: string;
    };
}
```

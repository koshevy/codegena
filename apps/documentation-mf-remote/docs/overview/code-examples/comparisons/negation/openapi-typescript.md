```typescript
export interface components {
    schemas: {
        PublicProfile: {
            name?: string;
            password?: string;
        };
        NotNull: string | null;
        /** @enum {unknown} */
        Role: "admin" | "editor" | "viewer";
    };
}
```

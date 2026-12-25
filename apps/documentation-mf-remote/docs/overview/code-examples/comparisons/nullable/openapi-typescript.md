```typescript
export interface components {
    schemas: {
        Profile: {
            nickname: string | null;
            /** @enum {string|null} */
            role: "admin" | "editor" | null;
            tags: (string | null)[] | null;
        };
    };
}
```

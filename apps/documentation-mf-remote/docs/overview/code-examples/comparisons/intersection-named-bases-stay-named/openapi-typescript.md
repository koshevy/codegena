```typescript
export interface components {
    schemas: {
        Entity: {
            id: string;
            /** Format: date-time */
            createdAt?: string;
        };
        Article: components["schemas"]["Entity"] & {
            /** @description Unix time */
            createdAt?: number;
            title: string;
            /** @enum {unknown} */
            status?: "draft" | "published";
        };
    };
}
```

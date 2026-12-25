```typescript
export interface components {
    schemas: {
        Entity: {
            id: string;
            /** Format: date-time */
            createdAt?: string;
        };
        Audited: {
            updatedBy?: string;
        };
        Article: components["schemas"]["Entity"];
        AuditedArticle: {
            title: string;
        } & (components["schemas"]["Entity"] & components["schemas"]["Audited"]);
    };
}
```

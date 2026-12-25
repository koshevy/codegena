```typescript
export type Entity = {
    id: string;
    createdAt?: string;
};

export type Audited = {
    updatedBy?: string;
};

export type Article = Entity;

export type AuditedArticle = Entity & Audited & {
    title: string;
};
```

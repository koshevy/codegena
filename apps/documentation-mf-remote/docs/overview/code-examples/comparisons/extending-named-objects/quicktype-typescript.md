```typescript
export interface Article {
    status?:   Status;
    title:     string;
    createdAt: Date;
    id:        string;
    [property: string]: unknown;
}

export type Status = "draft" | "published";

export interface Audited {
    updatedBy?: string;
    [property: string]: unknown;
}

export interface AuditedArticle {
    title:      string;
    createdAt?: Date;
    id:         string;
    updatedBy?: string;
    [property: string]: unknown;
}

export interface Schema {
    createdAt?: Date;
    id:         string;
    [property: string]: unknown;
}
```

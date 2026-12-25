```typescript
export interface Article {
}

export interface Audited {
    /**
     *
     */
    updatedBy?: string;
}

export interface AuditedArticle {
    /**
     *
     */
    id: string;
    /**
     *
     */
    createdAt?: Date;
    /**
     *
     */
    updatedBy?: string;
    /**
     *
     */
    title: string;
}

export interface Entity {
    /**
     *
     */
    id: string;
    /**
     *
     */
    createdAt?: Date;
}
```

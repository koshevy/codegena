```typescript
export interface Entity {
  id: string;
  createdAt?: string;
}

export interface Audited {
  updatedBy?: string;
}

export type AuditedArticle = Entity & Audited & {
  title: string;
};

export type Article = Entity;
```

```typescript
export type AuditedArticle = Entity &
  Audited & {
    title: string;
    [k: string]: unknown;
  };

export interface Entity {
  id: string;
  createdAt?: string;
  [k: string]: unknown;
}
export interface Audited {
  updatedBy?: string;
  [k: string]: unknown;
}
export interface Article {
  title: string;
  status?: "draft" | "published";
  [k: string]: unknown;
}
```

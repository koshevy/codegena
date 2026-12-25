```typescript
export interface AuditedArticle extends Entity, Audited {
  title: string;
}

export interface Article extends Entity {
  title: string;
  createdAt: `${number}-${number}-${number}T${number}:${number}:${number}${string}`;
  status?: 'draft' | 'published';
}

export interface Audited {
  updatedBy?: string;
}

export interface Entity {
  id: string;
  createdAt?: `${number}-${number}-${number}T${number}:${number}:${number}${string}`;
}
```

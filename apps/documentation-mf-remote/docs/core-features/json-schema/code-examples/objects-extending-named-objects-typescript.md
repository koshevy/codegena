```typescript
export interface Article extends Entity {
  title: string;
  createdAt: `${number}-${number}-${number}T${number}:${number}:${number}${string}`;
  status?: 'draft' | 'published';
}

export interface AuditedArticle extends Entity, Audited {
  title: string;
}
```

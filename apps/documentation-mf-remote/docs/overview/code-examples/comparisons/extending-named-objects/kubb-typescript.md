```typescript
export const articleStatusEnum = {
  draft: 'draft',
  published: 'published',
} as const;

export type ArticleStatusEnumKey = (typeof articleStatusEnum)[keyof typeof articleStatusEnum]

export type Article = {
  id: string;
  /**
   * Format: `date-time`
   */
  createdAt?: string;
} & {
  /**
   * Format: `date-time`
   */
  createdAt: string;
} & {
  title: string;
  status?: ArticleStatusEnumKey;
}

export type Audited = {
  updatedBy?: string;
}

export type AuditedArticle = Entity & Audited & {
  title: string;
}

export type Entity = {
  id: string;
  /**
   * Format: `date-time`
   */
  createdAt?: string;
}
```

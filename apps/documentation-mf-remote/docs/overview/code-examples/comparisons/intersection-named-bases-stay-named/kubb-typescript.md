```typescript
export const articleStatusEnum = {
  draft: 'draft',
  published: 'published',
} as const;

export type ArticleStatusEnumKey = (typeof articleStatusEnum)[keyof typeof articleStatusEnum]

export type Article = Entity & {
  /**
   * @description Unix time
   */
  createdAt?: number;
  title: string;
  status?: ArticleStatusEnumKey;
}

export type Entity = {
  id: string;
  /**
   * Format: `date-time`
   */
  createdAt?: string;
}
```

```typescript
export type Article = Entity & {
  /** Unix time */
  createdAt?: number;
  title: string;
  status?: ArticleStatus;
};

export type ArticleStatus = typeof ArticleStatus[keyof typeof ArticleStatus];

export const ArticleStatus = {
  draft: 'draft',
  published: 'published',
} as const;

export interface Entity {
  id: string;
  createdAt?: string;
}
```

```typescript
export type Article = {
  readonly id: string;
  title: string;
}

export type CreateArticleStatus201 = Article

export type CreateArticleBody = Omit<NonNullable<Article>, 'id'>
```

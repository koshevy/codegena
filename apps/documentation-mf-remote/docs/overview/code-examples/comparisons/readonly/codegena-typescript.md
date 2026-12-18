```typescript
export interface Article {
  id: string;
  title: string;
}

export type RequestCreateArticle<
  TContentType extends 'application/json' = 'application/json',
> = TContentType extends 'application/json' ? Article : never;

export type ResponseCreateArticle<
  TCode extends 201 = 201,
  TContentType extends 'application/json' = 'application/json',
> = TCode extends 201
  ? TContentType extends 'application/json'
    ? Article
    : never
  : unknown;
```

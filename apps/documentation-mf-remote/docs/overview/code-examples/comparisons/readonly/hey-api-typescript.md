```typescript
export type Article = {
    readonly id: string;
    title: string;
};

export type ArticleWritable = {
    title: string;
};

export type CreateArticleData = {
    body: ArticleWritable;
    path?: never;
    query?: never;
    url: '/articles';
};

export type CreateArticleResponses = {
    /**
     * Created
     */
    201: Article;
};
```

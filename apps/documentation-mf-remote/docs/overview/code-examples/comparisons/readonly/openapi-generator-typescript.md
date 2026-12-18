```typescript
export interface Article {
    readonly id: string;
    title: string;
}

export interface CreateArticleRequest {
    article: Omit<Article, 'id'>;
}

export class DefaultApi extends runtime.BaseAPI {
    async createArticle(requestParameters: CreateArticleRequest, initOverrides?: RequestInit | runtime.InitOverrideFunction): Promise<Article> {
        const response = await this.createArticleRaw(requestParameters, initOverrides);
        return await response.value();
    }
}
```

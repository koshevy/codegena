```typescript
export interface Article {
  readonly id: string;
  title: string;
}

export const createArticle = (
    article: NonReadonly<Article>, options?: AxiosRequestConfig
 ): Promise<AxiosResponse<Article>> => {
    return axios.post(
      `/articles`,
      article,options
    );
  }
```

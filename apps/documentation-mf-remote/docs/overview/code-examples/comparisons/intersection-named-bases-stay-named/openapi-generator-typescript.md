```typescript
export interface Article {
    /**
     *
     */
    id: string;
    /**
     * Unix time
     */
    createdAt?: number;
    /**
     *
     */
    title: string;
    /**
     *
     */
    status?: ArticleStatusEnum;
}

export const ArticleStatusEnum = {
    Draft: 'draft',
    Published: 'published',
} as const;

export type ArticleStatusEnum = typeof ArticleStatusEnum[keyof typeof ArticleStatusEnum];

export interface Entity {
    /**
     *
     */
    id: string;
    /**
     *
     */
    createdAt?: Date;
}
```

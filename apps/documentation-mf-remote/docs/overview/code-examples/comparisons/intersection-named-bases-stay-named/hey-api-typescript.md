```typescript
export type Article = Entity & {
    /**
     * Unix time
     */
    createdAt?: number;
    title: string;
    status?: 'draft' | 'published';
};

export type Entity = {
    id: string;
    createdAt?: string;
};
```

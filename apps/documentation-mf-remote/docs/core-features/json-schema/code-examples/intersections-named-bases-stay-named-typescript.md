```typescript
export type Article = Entity & {
  title: string;
  /**
   * Unix time
   */
  createdAt?: number;
  status?: 'draft' | 'published';
};
```

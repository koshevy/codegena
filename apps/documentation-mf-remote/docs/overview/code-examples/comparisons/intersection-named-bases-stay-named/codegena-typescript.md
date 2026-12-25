```typescript
export type Article = Entity & {
  title: string;
  /**
   * Unix time
   */
  createdAt?: number;
  status?: 'draft' | 'published';
};

export interface Entity {
  id: string;
  createdAt?: `${number}-${number}-${number}T${number}:${number}:${number}${string}`;
}
```

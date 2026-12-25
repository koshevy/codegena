```typescript
export type Article = Entity & {
  /**
   * Unix time
   */
  createdAt?: number;
  title: string;
  status?: "draft" | "published";
  [k: string]: unknown;
};

export interface Entity {
  id: string;
  createdAt?: string;
  [k: string]: unknown;
}
```

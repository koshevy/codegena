```typescript
export type Shape =
  | {
      radius: number;
      [k: string]: unknown;
    }
  | {
      side: number;
      [k: string]: unknown;
    };
```

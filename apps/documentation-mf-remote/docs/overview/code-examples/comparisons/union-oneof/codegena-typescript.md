```typescript
export type Shape =
  | {
      radius: number;
      side?: never;
    }
  | {
      side: number;
      radius?: never;
    };
```

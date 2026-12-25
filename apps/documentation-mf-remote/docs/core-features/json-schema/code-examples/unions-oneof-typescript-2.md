```typescript
export type NamedShape =
  | {
      radius: number;
      side?: never;
    }
  | {
      side: number;
      radius?: never;
    };
```

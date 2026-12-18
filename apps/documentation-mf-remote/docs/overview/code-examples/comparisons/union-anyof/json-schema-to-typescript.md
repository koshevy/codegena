```typescript
export type Contact =
  | {
      email: string;
      [k: string]: unknown;
    }
  | {
      phone: string;
      [k: string]: unknown;
    };
```

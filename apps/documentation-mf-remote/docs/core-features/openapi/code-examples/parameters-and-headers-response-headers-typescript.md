```typescript
export type ResponseHeadersGetJson<TCode extends 200 | 401 = 200 | 401> =
  TCode extends 200
    ? {
        'X-Count'?: number;
      }
    : unknown;
```

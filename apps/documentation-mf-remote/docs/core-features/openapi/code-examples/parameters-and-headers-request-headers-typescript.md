```typescript
export interface RequestHeadersGetMixed {
  'x-client'?: string;
  'x-request-id': RequestId;
}

export type RequestId = `req-${string}`;
```

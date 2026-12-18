```typescript
export interface Money {
  amount?: number;
  currency?: string;
  [k: string]: unknown;
}

export interface Invoice {
  total?: {
    [k: string]: unknown;
  };
  [k: string]: unknown;
}
```

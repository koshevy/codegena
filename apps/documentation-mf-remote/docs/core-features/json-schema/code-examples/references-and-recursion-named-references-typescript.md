```typescript
export interface Invoice {
  total?: Money;
}

export interface Money {
  amount?: number;
  currency?: string;
}
```

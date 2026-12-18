```typescript
export interface Payment {
  amount: number;
  cardNumber?: string;
  billingAddress?: string;
  [k: string]: unknown;
}
```

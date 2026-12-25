```typescript
export type Payment =
  | {
      amount: number;
      cardNumber?: never;
      billingAddress?: string;
    }
  | {
      amount: number;
      cardNumber: string;
      billingAddress: string;
    };
```

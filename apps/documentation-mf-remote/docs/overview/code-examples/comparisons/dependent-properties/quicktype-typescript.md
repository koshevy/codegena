```typescript
export interface Payment {
    amount:          number;
    billingAddress?: string;
    cardNumber?:     string;
    [property: string]: unknown;
}
```

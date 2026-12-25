```typescript
export type Delivery =
  | {
      method: 'courier';
      address: string;
      store?: string;
    }
  | {
      method: 'pickup';
      address?: string;
      store: string;
    };
```

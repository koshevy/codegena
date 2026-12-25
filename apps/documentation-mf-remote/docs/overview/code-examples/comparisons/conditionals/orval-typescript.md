```typescript
export type DeliveryMethod = typeof DeliveryMethod[keyof typeof DeliveryMethod];

export const DeliveryMethod = {
  pickup: 'pickup',
  courier: 'courier',
} as const;

export interface Delivery {
  method: DeliveryMethod;
  address?: string;
  store?: string;
}
```

```typescript
export const deliveryMethodEnum = {
  pickup: 'pickup',
  courier: 'courier',
} as const;

export type DeliveryMethodEnumKey = (typeof deliveryMethodEnum)[keyof typeof deliveryMethodEnum]

export type Delivery = {
  method: DeliveryMethodEnumKey;
  address?: string;
  store?: string;
}
```

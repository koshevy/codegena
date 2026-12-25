```typescript
type CourierDelivery = Delivery<'result', { method: 'courier' }>;
// { method: 'courier' } & { address: string }

type PickupDelivery = Delivery<'result', { method: 'pickup' }>;
// { method: 'pickup' } & { store: string }
```

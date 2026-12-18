```typescript
export interface Delivery {
    /**
     *
     */
    method: DeliveryMethodEnum;
    /**
     *
     */
    address?: string;
    /**
     *
     */
    store?: string;
}

export const DeliveryMethodEnum = {
    Pickup: 'pickup',
    Courier: 'courier',
} as const;
export type DeliveryMethodEnum = typeof DeliveryMethodEnum[keyof typeof DeliveryMethodEnum];
```

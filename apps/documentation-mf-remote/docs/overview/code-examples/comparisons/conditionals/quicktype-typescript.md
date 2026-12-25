```typescript
export interface Delivery {
    address?: string;
    method:   Method;
    store?:   string;
    [property: string]: unknown;
}

export type Method = "pickup" | "courier";
```

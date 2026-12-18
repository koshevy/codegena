```typescript
export interface Delivery {
  method: "pickup" | "courier";
  address?: string;
  store?: string;
  [k: string]: unknown;
}
```

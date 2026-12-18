```typescript
export interface components {
    schemas: {
        Delivery: {
            /** @enum {unknown} */
            method: "pickup" | "courier";
            address?: string;
            store?: string;
        };
    };
}
```

```typescript
export interface components {
    schemas: {
        Money: {
            amount?: number;
            currency?: string;
        };
        Invoice: {
            total?: unknown;
        };
    };
}
```

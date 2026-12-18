```typescript
export interface Invoice {
    total?: unknown;
    [property: string]: unknown;
}

export interface Money {
    amount?:   number;
    currency?: string;
    [property: string]: unknown;
}
```

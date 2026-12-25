```typescript
export interface components {
    schemas: {
        Tags: string[];
        Point: [
            number,
            number
        ];
        LogLine: [
            string,
            "info" | "warn" | "error"
        ];
    };
}
```

```typescript
export interface components {
    schemas: {
        Settings: {
            [key: string]: boolean;
        };
        Translations: {
            default?: string;
        } & {
            [key: string]: string;
        };
    };
}
```

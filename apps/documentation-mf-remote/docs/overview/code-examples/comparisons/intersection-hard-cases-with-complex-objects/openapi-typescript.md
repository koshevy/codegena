```typescript
export interface components {
    schemas: {
        InlineObjectCompositionPatterns: {
            [key: string]: {
                isActivated?: boolean;
            };
        } & {
            [key: string]: {
                description: string;
            };
        } & unknown & unknown & {
            [key: string]: {
                isActivated?: boolean;
                name: string;
            };
        } & {
            [key: string]: {
                extendedOptions?: Record<string, never>;
            };
        } & {
            [key: string]: unknown;
        } & {
            [key: string]: {
                isActivated?: boolean;
                corePropertyRef: string;
            };
        };
    };
}
```

```typescript
export interface Example {
    settings:     { [key: string]: boolean };
    translations: Translations;
    [property: string]: unknown;
}

export interface Translations {
    default?: string;
    [property: string]: unknown;
}
```

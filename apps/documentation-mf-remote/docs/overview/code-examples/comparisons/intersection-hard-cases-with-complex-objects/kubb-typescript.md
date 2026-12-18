```typescript
export type InlineObjectCompositionPatterns = {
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
    extendedOptions?: object;
  };
} & {
  [key: string]: unknown;
} & {
  [key: string]: {
    isActivated?: boolean;
    corePropertyRef: string;
  };
}
```

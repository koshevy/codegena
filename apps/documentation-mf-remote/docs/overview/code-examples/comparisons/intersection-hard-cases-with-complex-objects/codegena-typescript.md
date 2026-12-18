```typescript
export type InlineObjectCompositionPatterns = Record<
  string,
  {
    isActivated: boolean;
    forbiddenProperty?: never;
    anotherForbiddenProperty?: never;
    description: string;
  }
> &
  Record<
    `CORE_PROP_${string}`,
    {
      name: string;
      isActivated?: boolean;
      extendedOptions?: Record<string, unknown>;
    }
  > &
  Record<
    `EXTENDED_PROP_${string}`,
    {
      corePropertyRef: string;
      isActivated?: boolean;
    }
  >;
```

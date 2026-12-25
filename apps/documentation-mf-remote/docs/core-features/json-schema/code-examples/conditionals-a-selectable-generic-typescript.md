```typescript
/**
 * ## Delivery
 */
export type Delivery<
  TPart extends 'base' | 'if' | 'then' | 'else' | 'result',
  TRealPart extends Delivery<'base', TRealPart> = {
    method: 'courier' | 'pickup';
  },
> = TPart extends 'base'
  ? {
      method: 'courier' | 'pickup';
    }
  : TPart extends 'if'
    ? {
        method?: 'courier';
      }
    : TPart extends 'then'
      ? {
          address: string;
        }
      : TPart extends 'else'
        ? {
            store: string;
          }
        : TPart extends 'result'
          ? ConditionalResultType<
              Delivery<'base', TRealPart>,
              TRealPart,
              Delivery<'if', TRealPart>,
              Delivery<'then', TRealPart>,
              Delivery<'else', TRealPart>
            >
          : never;

type ConditionalResultType<
  TBasePart,
  TRealPart extends TBasePart,
  TConditionPart,
  TPositiveCase,
  TNegativeCase,
> = TRealPart & (TRealPart extends TConditionPart ? TPositiveCase : TNegativeCase);
```

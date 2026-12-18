```typescript
export type ComprehensiveSchema =
  | ({
      [k: string]: {
        isActivated?: boolean;
        [k: string]: unknown;
      };
    } & {
      [k: string]: {
        description: string;
        [k: string]: unknown;
      };
    } & {
      /**
       * This interface was referenced by `undefined`'s JSON-Schema definition
       * via the `patternProperty` "^CORE_PROP_[A-Z0-9_]+$".
       */
      [k: string]: {
        isActivated?: boolean;
        name: string;
        [k: string]: unknown;
      };
    } & {
      /**
       * This interface was referenced by `undefined`'s JSON-Schema definition
       * via the `patternProperty` "^CORE_PROP_[A-Z0-9_]+$".
       */
      [k: string]: {
        extendedOptions?: {
          [k: string]: unknown;
        };
        [k: string]: unknown;
      };
    } & {
      /**
       * This interface was referenced by `undefined`'s JSON-Schema definition
       * via the `patternProperty` "^CORE_PROP_[A-Z0-9_]+$".
       */
      [k: string]: {
        [k: string]: unknown;
      };
    } & {
      /**
       * This interface was referenced by `undefined`'s JSON-Schema definition
       * via the `patternProperty` "^EXTENDED_PROP_[A-Z0-9_]+$".
       */
      [k: string]: {
        isActivated?: boolean;
        corePropertyRef: string;
        [k: string]: unknown;
      };
    })
```

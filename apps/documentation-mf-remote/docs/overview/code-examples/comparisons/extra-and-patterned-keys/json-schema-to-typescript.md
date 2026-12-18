```typescript
export interface Settings {
  [k: string]: boolean;
}
export interface Translations {
  default?: string;
  /**
   * This interface was referenced by `Translations`'s JSON-Schema definition
   * via the `patternProperty` "^title-[a-z]{2}$".
   */
  [k: string]: string | undefined;
}
```

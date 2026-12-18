```typescript
export type Settings = Record<string, boolean>;

export type Translations = Record<`title-${string}`, string> & {
  default?: string;
};
```

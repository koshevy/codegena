```typescript
export type Translations = Record<`title-${string}`, string> & {
  default?: string;
};

export type Settings = Record<string, boolean>;
```

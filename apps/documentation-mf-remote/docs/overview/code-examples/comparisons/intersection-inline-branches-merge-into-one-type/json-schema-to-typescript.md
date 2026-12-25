```typescript
export type Inline = {
  a?: string;
  [k: string]: unknown;
} & {
  b: number;
  [k: string]: unknown;
};
```

```typescript
export type Inline = {
  a?: string;
} & {
  b: number;
} & Required<Pick<{
  a?: string;
} & {
  b: number;
}, 'a'>>;
```

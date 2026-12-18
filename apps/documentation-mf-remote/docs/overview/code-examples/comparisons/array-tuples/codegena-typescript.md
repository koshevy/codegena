```typescript
export type LogLine = [
  `${number}-${number}-${number}T${number}:${number}:${number}${string}`,
  'info' | 'warn' | 'error',
  ...string[],
];

export type Point = [number, number];

export type Tags = string[];
```

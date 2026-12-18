```typescript
export type Tags = string[];

export type Point = [number, number];

export type LogLineItem1 = typeof LogLineItem1[keyof typeof LogLineItem1];

export const LogLineItem1 = {
  info: 'info',
  warn: 'warn',
  error: 'error',
} as const;

export type LogLine = [string, LogLineItem1, ...string[]];
```

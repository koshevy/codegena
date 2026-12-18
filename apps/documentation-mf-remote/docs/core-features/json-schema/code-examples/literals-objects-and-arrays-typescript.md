```typescript
export type DefaultChannel = {
  kind: 'manual';
  priority: 1;
};

export type Channel =
  | {
      kind: 'email';
      enabled: true;
    }
  | {
      kind: 'phone';
      enabled: false;
    };

export type Pair = ['email', 2] | [false, null];
```

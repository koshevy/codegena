```typescript
export interface PublicProfile {
  name?: string;
  password?: never;
}

export type NotNull = string;

export type Role = 'editor' | 'viewer';
```

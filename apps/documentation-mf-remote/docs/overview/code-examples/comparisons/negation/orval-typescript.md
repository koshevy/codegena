```typescript
export interface PublicProfile {
  name?: string;
  password?: string;
}

/**
 * @nullable
 */
export type NotNull = string | null;

export type Role = typeof Role[keyof typeof Role];

export const Role = {
  admin: 'admin',
  editor: 'editor',
  viewer: 'viewer',
} as const;
```

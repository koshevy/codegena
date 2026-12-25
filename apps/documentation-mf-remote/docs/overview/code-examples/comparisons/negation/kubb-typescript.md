```typescript
export type PublicProfile = {
  name?: string;
  password?: string;
}

export type NotNull = string | null

export const role = {
  admin: 'admin',
  editor: 'editor',
  viewer: 'viewer',
} as const;

export type RoleKey = (typeof role)[keyof typeof role]

export type Role = RoleKey
```

```typescript
export const profileRoleEnum = {
  admin: 'admin',
  editor: 'editor',
} as const;

export type ProfileRoleEnumKey = (typeof profileRoleEnum)[keyof typeof profileRoleEnum]

export type Profile = {
  nickname: string | null;
  role: ProfileRoleEnumKey | null;
  tags: (string | null)[] | null;
}
```

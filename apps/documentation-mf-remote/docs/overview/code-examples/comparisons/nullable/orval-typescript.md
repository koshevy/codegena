```typescript
export type ProfileRole = typeof ProfileRole[keyof typeof ProfileRole] | null;

export const ProfileRole = {
  admin: 'admin',
  editor: 'editor',
} as const;

export interface Profile {
  /** @nullable */
  nickname: string | null;
  /** @nullable */
  role: ProfileRole;
  /** @nullable */
  tags: (string | null)[] | null;
}
```

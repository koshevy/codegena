```typescript
export interface Profile {
    nickname: string | null;
    role: ProfileRoleEnum | null;
    tags: Array<string | null> | null;
}

export const ProfileRoleEnum = {
    Admin: 'admin',
    Editor: 'editor',
} as const;

export type ProfileRoleEnum = typeof ProfileRoleEnum[keyof typeof ProfileRoleEnum];
```

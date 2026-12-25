```typescript
export interface Example {
    /**
     *
     */
    publicProfile: PublicProfile;
    /**
     *
     */
    notNull: string | null;
    /**
     *
     */
    role: Role;
}

export interface PublicProfile {
    /**
     *
     */
    name?: string;
    /**
     *
     */
    password?: string;
}

export const Role = {
    Admin: 'admin',
    Editor: 'editor',
    Viewer: 'viewer',
} as const;
export type Role = typeof Role[keyof typeof Role];
```

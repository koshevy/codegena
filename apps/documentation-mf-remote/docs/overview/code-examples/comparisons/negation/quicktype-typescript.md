```typescript
export interface Example {
    notNull:       null | string;
    publicProfile: PublicProfile;
    role:          Role;
    [property: string]: unknown;
}

export interface PublicProfile {
    name?:     string;
    password?: string;
    [property: string]: unknown;
}

export type Role = "admin" | "editor" | "viewer";
```

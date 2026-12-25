```typescript
export type NotNull = string | null;
export type Role = "admin" | "editor" | "viewer";

export interface PublicProfile {
  name?: string;
  password?: string;
  [k: string]: unknown;
}
```

```typescript
export type UserRole = string;

export interface User {
  /** @pattern ^user-[0-9]+$ */
  id: string;
  role: UserRole;
}
```

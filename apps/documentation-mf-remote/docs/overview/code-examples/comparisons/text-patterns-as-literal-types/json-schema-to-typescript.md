```typescript
export type UserRole = string;

export interface User {
  id: string;
  role: UserRole;
  [k: string]: unknown;
}
```

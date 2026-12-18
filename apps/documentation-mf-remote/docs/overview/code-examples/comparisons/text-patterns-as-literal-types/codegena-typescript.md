```typescript
export interface User {
  id: `user-${string}`;
  role: UserRole;
}

export type UserRole = 'admin' | 'editor';
```

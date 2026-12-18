```typescript
export type User = {
  /**
   * @pattern ^user-[0-9]+$
   */
  id: string;
  /**
   * @pattern ^(admin|editor)$
   */
  role: UserRole;
}

/**
 * @pattern ^(admin|editor)$
 */
export type UserRole = string
```

```typescript
/**
 * A registered user.
 */
export interface User {
  /**
   * Unique identifier.
   */
  id: string;
  email: string;
  /**
   * @deprecated
   */
  nickname?: string;
}
```

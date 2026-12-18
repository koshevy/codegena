```typescript
/**
 * ## Account
 */
export interface Account {
  id: number;
  name: string;
  balance?: number;
  isActive?: boolean;
  deletedAt?: null;
  metadata?: unknown;
}
```

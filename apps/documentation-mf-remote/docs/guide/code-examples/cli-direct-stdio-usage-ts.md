```ts
/**
 * ## Account
 */
export interface Account {
  id: string;
  status: Status;
  role?: 'member' | 'admin';
}

export type Status = 'active' | 'disabled';
```

```typescript
export type Account = {
  email: string;
  password: string;
}

export type CreateAccountStatus201 = Omit<NonNullable<Account>, 'password'>

export type CreateAccountBody = Account
```

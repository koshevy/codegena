```typescript
export type Account = {
    email: string;
};

export type AccountWritable = {
    email: string;
    password: string;
};

export type CreateAccountData = {
    body: AccountWritable;
    path?: never;
    query?: never;
    url: '/accounts';
};

export type CreateAccountResponses = {
    /**
     * Created
     */
    201: Account;
};
```

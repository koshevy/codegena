```typescript
export type User = {
    readonly id: string;
    readonly dateCreated: string;
    email: string;
};

export type UserWritable = {
    email: string;
    password: string;
};

export type CreateUserData = {
    body: UserWritable;
    path?: never;
    query?: never;
    url: '/users';
};

export type CreateUserResponses = {
    /**
     * Created
     */
    201: User;
};
```

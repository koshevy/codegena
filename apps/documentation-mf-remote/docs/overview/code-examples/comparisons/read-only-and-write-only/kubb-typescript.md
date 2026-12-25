```typescript
export type User = {
  readonly id: string;
  readonly dateCreated: string;
  email: string;
  password: string;
};

export type CreateUser201 = Omit<NonNullable<User>, "password">;

export type CreateUserMutationRequest = Omit<
  NonNullable<User>,
  "id" | "dateCreated"
>;

export type CreateUserMutationResponse = CreateUser201;
```

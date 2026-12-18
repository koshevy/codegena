```typescript
export interface Account {
  email: string;
  password: string;
}

export type RequestCreateAccount<
  TContentType extends 'application/json' = 'application/json',
> = TContentType extends 'application/json' ? Account : never;

export type ResponseCreateAccount<
  TCode extends 201 = 201,
  TContentType extends 'application/json' = 'application/json',
> = TCode extends 201
  ? TContentType extends 'application/json'
    ? Account
    : never
  : unknown;
```

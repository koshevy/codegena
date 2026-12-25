```typescript
export interface User {
  /**
   * The schema marks this field `readOnly`. OpenAPI request variants omit it.
   */
  id: string;
  /**
   * The schema marks this field `readOnly`. OpenAPI request variants omit it.
   */
  dateCreated: `${number}-${number}-${number}T${number}:${number}:${number}${string}`;
  email: string;
  /**
   * The schema marks this field `writeOnly`. OpenAPI response variants omit
   * it.
   */
  password: string;
}

export type UserWritable = Omit<User, 'id' | 'dateCreated'>;

export type UserReadable = Omit<User, 'password'>;

export type RequestCreateUser<
  TContentType extends 'application/json' = 'application/json',
> = TContentType extends 'application/json' ? UserWritable : never;

export type ResponseCreateUser<
  TCode extends 201 = 201,
  TContentType extends 'application/json' = 'application/json',
> = TCode extends 201
  ? TContentType extends 'application/json'
    ? UserReadable
    : never
  : unknown;
```

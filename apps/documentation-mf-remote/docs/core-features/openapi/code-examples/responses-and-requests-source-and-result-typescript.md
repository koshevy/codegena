```typescript
export type RequestCreatePet<
  TContentType extends 'application/json' = 'application/json',
> = TContentType extends 'application/json' ? NewPet : never;

export type ResponseCreatePet<
  TCode extends 201 | 400 = 201 | 400,
  TContentType extends 'application/json' | 'text/plain' =
    'application/json' | 'text/plain',
> = TCode extends 201
  ? TContentType extends 'application/json'
    ? Pet
    : never
  : TCode extends 400
    ? TContentType extends 'application/json'
      ? {
          message: string;
        }
      : TContentType extends 'text/plain'
        ? string
        : never
    : unknown;
```

```typescript
export type ResponseSavePet<
  TCode extends 200 | 201 | 400 | 401 | 403 = 200 | 201 | 400 | 401 | 403,
  TContentType extends
    'application/json' | 'text/csv' | 'application/problem+json' | 'text/plain' =
    'application/json' | 'text/csv' | 'application/problem+json' | 'text/plain',
> = TCode extends 200
  ? TContentType extends 'application/json'
    ? UpdatedPet
    : TContentType extends 'text/csv'
      ? PetCsv
      : never
  : TCode extends 201
    ? TContentType extends 'application/json'
      ? CreatedPet
      : never
    : TCode extends 400
      ? TContentType extends 'application/problem+json'
        ? InvalidPet
        : TContentType extends 'text/plain'
          ? ErrorText
          : never
      : TCode extends 401
        ? TContentType extends 'application/json'
          ? LoginRequired
          : never
        : TCode extends 403
          ? TContentType extends 'application/json'
            ? AccessDenied
            : never
          : unknown;
```

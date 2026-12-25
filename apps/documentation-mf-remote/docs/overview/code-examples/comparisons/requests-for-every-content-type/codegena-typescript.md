```typescript
export type RequestCreatePet<
  TContentType extends
    | 'application/json'
    | 'application/x-www-form-urlencoded'
    | 'multipart/form-data'
    | 'text/csv' =
    | 'application/json'
    | 'application/x-www-form-urlencoded'
    | 'multipart/form-data'
    | 'text/csv',
> = TContentType extends 'application/json'
  ? NewPet
  : TContentType extends 'application/x-www-form-urlencoded'
    ? PetForm
    : TContentType extends 'multipart/form-data'
      ? PetUpload
      : TContentType extends 'text/csv'
        ? PetCsv
        : never;
```

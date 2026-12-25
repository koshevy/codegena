```typescript
export type CreatePetBodyJson = NewPet

export type CreatePetBodyFormUrlEncoded = PetForm

export type CreatePetBodyFormData = PetUpload

export type CreatePetBodyCsv = PetCsv

export type CreatePetBody = CreatePetBodyJson | CreatePetBodyFormUrlEncoded | CreatePetBodyFormData | CreatePetBodyCsv

export type CreatePetOptions = {
  body: CreatePetBodyJson;
  path?: never;
  query?: never;
  headers?: never;
  contentType?: 'application/json' | {
    request: 'application/json';
  };
} | {
  body: CreatePetBodyFormUrlEncoded;
  path?: never;
  query?: never;
  headers?: never;
  contentType: 'application/x-www-form-urlencoded' | {
    request: 'application/x-www-form-urlencoded';
  };
} | {
  body: CreatePetBodyFormData;
  path?: never;
  query?: never;
  headers?: never;
  contentType: 'multipart/form-data' | {
    request: 'multipart/form-data';
  };
} | {
  body: CreatePetBodyCsv;
  path?: never;
  query?: never;
  headers?: never;
  contentType: 'text/csv' | {
    request: 'text/csv';
  };
}
```

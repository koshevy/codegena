```typescript
export type SavePetStatus200Json = UpdatedPet

export type SavePetStatus200Csv = PetCsv

export type SavePetStatus200 = SavePetStatus200Json | SavePetStatus200Csv

export type SavePetStatus201 = CreatedPet

export type SavePetStatus400ProblemJson = InvalidPet

export type SavePetStatus400Plain = ErrorText

export type SavePetStatus400 = SavePetStatus400ProblemJson | SavePetStatus400Plain

export type SavePetStatus401 = LoginRequired

export type SavePetStatus403 = AccessDenied

export type SavePetResponses = {
  '200': {
    contentType: 'application/json';
    data: SavePetStatus200Json;
  } | {
    contentType: 'text/csv';
    data: SavePetStatus200Csv;
  };
  '201': SavePetStatus201;
  '400': {
    contentType: 'application/problem+json';
    data: SavePetStatus400ProblemJson;
  } | {
    contentType: 'text/plain';
    data: SavePetStatus400Plain;
  };
  '401': SavePetStatus401;
  '403': SavePetStatus403;
}

/**
 * @description Union of all possible responses
 */
export type SavePetResponse = SavePetStatus200 | SavePetStatus201
```

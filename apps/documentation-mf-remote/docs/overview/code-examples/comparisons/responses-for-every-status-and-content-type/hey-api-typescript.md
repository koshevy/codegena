```typescript
export type SavePetErrors = {
    /**
     * Invalid data
     */
    400: InvalidPet;
    /**
     * Not signed in
     */
    401: LoginRequired;
    /**
     * No access
     */
    403: AccessDenied;
};

export type SavePetError = SavePetErrors[keyof SavePetErrors];

export type SavePetResponses = {
    /**
     * Updated
     */
    200: UpdatedPet;
    /**
     * Created
     */
    201: CreatedPet;
};

export type SavePetResponse = SavePetResponses[keyof SavePetResponses];
```

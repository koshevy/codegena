```typescript
export interface CreatePetRequest {
    /**
     *
     */
    newPet: NewPet;
}

export class DefaultApi extends runtime.BaseAPI {
    async createPet(requestParameters: CreatePetRequest, initOverrides?: RequestInit | runtime.InitOverrideFunction): Promise<void> {
        await this.createPetRaw(requestParameters, initOverrides);
    }
}
```

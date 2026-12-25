```typescript
export interface Adoption {
    petId: string;
    adoptedAt: string;
}

export interface Receipt {
    id: string;
}

export interface OnPetAdoptedRequest {
    adoption: Adoption;
}

export class DefaultApi extends runtime.BaseAPI {
    async onPetAdopted(requestParameters: OnPetAdoptedRequest, initOverrides?: RequestInit | runtime.InitOverrideFunction): Promise<Receipt> {
        const response = await this.onPetAdoptedRaw(requestParameters, initOverrides);
        return await response.value();
    }
}
```

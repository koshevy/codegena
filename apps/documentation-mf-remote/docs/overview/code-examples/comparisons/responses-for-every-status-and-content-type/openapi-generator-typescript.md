```typescript
export class DefaultApi extends runtime.BaseAPI {
    async savePetRaw(requestParameters: SavePetRequest, initOverrides?: RequestInit | runtime.InitOverrideFunction): Promise<runtime.ApiResponse<UpdatedPet>> {
        const requestOptions = await this.savePetRequestOpts(requestParameters);
        const response = await this.request(requestOptions, initOverrides);

        return new runtime.JSONApiResponse(response, (jsonValue) => UpdatedPetFromJSON(jsonValue));
    }

    async savePet(requestParameters: SavePetRequest, initOverrides?: RequestInit | runtime.InitOverrideFunction): Promise<UpdatedPet> {
        const response = await this.savePetRaw(requestParameters, initOverrides);
        return await response.value();
    }
}
```

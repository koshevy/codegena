```typescript
export const savePet = (
    petId: string, options?: AxiosRequestConfig
 ): Promise<AxiosResponse<UpdatedPet | PetCsv | CreatedPet>> => {
    return axios.put(
      `/pets/${petId}`,
      undefined,options
    );
  }

export type SavePetResult = AxiosResponse<UpdatedPet | PetCsv | CreatedPet>
```

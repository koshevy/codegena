```typescript
export const createPet = (
    createPetBody: NewPet | PetForm | PetUpload | PetCsv, options?: AxiosRequestConfig
 ): Promise<AxiosResponse<void>> => {
    return axios.post(
      `/pets`,
      createPetBody,options
    );
  }
```

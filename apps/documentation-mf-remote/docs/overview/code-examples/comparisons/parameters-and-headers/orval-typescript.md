```typescript
export type ListPetsParams = {
  limit: Limit;
  sort?: Sort;
};

export const listPets = (
    shopId: ShopId,
    params: ListPetsParams, options?: AxiosRequestConfig
 ): Promise<AxiosResponse<void>> => {
    return axios.get(
      `/shops/${shopId}/pets`,{
    ...options,
        params: {...params, ...options?.params},}
    );
  }
```

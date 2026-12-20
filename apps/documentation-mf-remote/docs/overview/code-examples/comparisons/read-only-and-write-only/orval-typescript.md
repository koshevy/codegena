```typescript
export interface User {
  readonly id: string;
  readonly dateCreated: string;
  email: string;
  password: string;
}

export const createUser = (
    user: NonReadonly<User>, options?: AxiosRequestConfig
 ): Promise<AxiosResponse<User>> => {
    return axios.post(
      `/users`,
      user,options
    );
  }
```

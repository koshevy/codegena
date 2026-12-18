```typescript
export interface Account {
  email: string;
  password: string;
}

export const createAccount = (
    account: Account, options?: AxiosRequestConfig
 ): Promise<AxiosResponse<Account>> => {
    return axios.post(
      `/accounts`,
      account,options
    );
  }
```

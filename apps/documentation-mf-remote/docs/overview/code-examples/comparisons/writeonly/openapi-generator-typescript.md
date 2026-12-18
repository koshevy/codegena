```typescript
export interface Account {
    email: string;
    password: string;
}

export interface CreateAccountRequest {
    account: Account;
}

export class DefaultApi extends runtime.BaseAPI {
    async createAccount(requestParameters: CreateAccountRequest, initOverrides?: RequestInit | runtime.InitOverrideFunction): Promise<Account> {
        const response = await this.createAccountRaw(requestParameters, initOverrides);
        return await response.value();
    }
}
```

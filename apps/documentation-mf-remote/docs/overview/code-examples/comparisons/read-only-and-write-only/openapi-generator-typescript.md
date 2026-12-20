```typescript
export interface User {
    readonly id: string;
    readonly dateCreated: Date;
    email: string;
    password: string;
}

export interface CreateUserRequest {
    user: Omit<User, 'id'|'dateCreated'>;
}

export class DefaultApi extends runtime.BaseAPI {
    async createUser(requestParameters: CreateUserRequest, initOverrides?: RequestInit | runtime.InitOverrideFunction): Promise<User> {
        const response = await this.createUserRaw(requestParameters, initOverrides);
        return await response.value();
    }
}
```

```typescript
export interface ListPetsRequest {
    /**
     *
     */
    shopId: string;
    /**
     *
     */
    limit: number;
    /**
     *
     */
    xRequestId: string;
    /**
     *
     */
    session: string;
    /**
     *
     */
    sort?: Sort;
    /**
     *
     */
    xClient?: Client;
}

export class DefaultApi extends runtime.BaseAPI {
    async listPetsRequestOpts(requestParameters: ListPetsRequest): Promise<runtime.RequestOpts> {
        if (requestParameters['shopId'] == null) {
            throw new runtime.RequiredError(
                'shopId',
                'Required parameter "shopId" was null or undefined when calling listPets().'
            );
        }

        if (requestParameters['limit'] == null) {
            throw new runtime.RequiredError(
                'limit',
                'Required parameter "limit" was null or undefined when calling listPets().'
            );
        }

        if (requestParameters['xRequestId'] == null) {
            throw new runtime.RequiredError(
                'xRequestId',
                'Required parameter "xRequestId" was null or undefined when calling listPets().'
            );
        }

        if (requestParameters['session'] == null) {
            throw new runtime.RequiredError(
                'session',
                'Required parameter "session" was null or undefined when calling listPets().'
            );
        }

        const queryParameters: any = {};

        if (requestParameters['limit'] != null) {
            queryParameters['limit'] = requestParameters['limit'];
        }

        if (requestParameters['sort'] != null) {
            queryParameters['sort'] = requestParameters['sort'];
        }

        const headerParameters: runtime.HTTPHeaders = {};

        if (requestParameters['xRequestId'] != null) {
            headerParameters['X-Request-Id'] = String(requestParameters['xRequestId']);
        }

        if (requestParameters['xClient'] != null) {
            headerParameters['X-Client'] = String(requestParameters['xClient']);
        }


        let urlPath = `/shops/{shopId}/pets`;
        urlPath = urlPath.replace('{shopId}', encodeURIComponent(String(requestParameters['shopId'])));

        return {
            path: urlPath,
            method: 'GET',
            headers: headerParameters,
            query: queryParameters,
        };
    }
}
```

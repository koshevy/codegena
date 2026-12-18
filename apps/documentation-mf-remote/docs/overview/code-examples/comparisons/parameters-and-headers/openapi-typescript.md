```typescript
export interface operations {
    listPets: {
        parameters: {
            query: {
                limit: components["schemas"]["Limit"];
                sort?: components["schemas"]["Sort"];
            };
            header: {
                "X-Request-Id": components["schemas"]["RequestId"];
                "X-Client"?: components["schemas"]["Client"];
            };
            path: {
                shopId: components["schemas"]["ShopId"];
            };
            cookie: {
                session: components["schemas"]["Session"];
            };
        };
        requestBody?: never;
        responses: {
            /** @description Pets */
            200: {
                headers: {
                    "X-Total-Count": components["schemas"]["TotalCount"];
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Too many requests */
            429: {
                headers: {
                    "Retry-After": components["schemas"]["RetryAfter"];
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
}
```

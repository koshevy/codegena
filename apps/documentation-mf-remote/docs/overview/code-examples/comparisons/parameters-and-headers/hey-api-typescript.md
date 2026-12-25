```typescript
export type ListPetsData = {
    body?: never;
    headers: {
        'X-Request-Id': RequestId;
        'X-Client'?: Client;
    };
    path: {
        shopId: ShopId;
    };
    query: {
        limit: Limit;
        sort?: Sort;
    };
    url: '/shops/{shopId}/pets';
};
```

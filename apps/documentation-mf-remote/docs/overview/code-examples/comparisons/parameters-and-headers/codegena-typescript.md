```typescript
export interface PathParametersListPets {
  shopId: ShopId;
}

export interface QueryParametersListPets {
  limit: Limit;
  sort?: Sort;
}

export interface RequestHeadersListPets {
  'X-Request-Id': RequestId;
  'X-Client'?: Client;
}

export type ResponseHeadersListPets<TCode extends 200 | 429 = 200 | 429> =
  TCode extends 200
    ? {
        'X-Total-Count'?: TotalCount;
      }
    : TCode extends 429
      ? {
          'Retry-After'?: RetryAfter;
        }
      : unknown;
```

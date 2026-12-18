```typescript
export type ListPetsPath = {
  shopId: ShopId;
}

export type ListPetsQuery = {
  limit: Limit;
  sort?: SortKey;
}

export type ListPetsHeaders = {
  'X-Request-Id': RequestId;
  'X-Client'?: ClientKey;
}

export type ListPetsCookies = {
  session: Session;
}

export type ListPetsStatus200Headers = {
  'X-Total-Count': TotalCount;
}

export type ListPetsStatus429Headers = {
  'Retry-After': RetryAfter;
}
```

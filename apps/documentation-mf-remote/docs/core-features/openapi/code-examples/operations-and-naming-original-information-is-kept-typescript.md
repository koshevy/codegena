```typescript
/**
 * #### Original info
 *
 * - Path: `/mixed`
 * - Method: `GET`
 * - Operation ID: `getMixed`
 * - Tags: `Matrix`
 */
export namespace GetMixed {
  export type QueryParameters = QueryParametersGetMixed;
  export type Request = RequestGetMixed;
  export type RequestHeaders = RequestHeadersGetMixed;
  export type Response<
    TCode extends 200 | 401 = 200 | 401,
    TContentType extends 'application/json' | 'text/plain' | 'application/octet-stream' =
      'application/json' | 'text/plain' | 'application/octet-stream',
  > = ResponseGetMixed<TCode, TContentType>;
  export namespace Lib {
    export type RequestId = __RequestId;
    export type Success = __Success;
    export type Failure = __Failure;
  }
}
```

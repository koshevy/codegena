# Codegena AJV validators for TypeScript

Generate precompiled AJV validators from your OpenAPI or JSON Schema document.
Each `is…` export checks an `unknown` value and narrows its TypeScript type
when the check succeeds.

> [!NOTE]
> **Why precompile AJV validators?** AJV generates JavaScript when it compiles
> schemas. A strict browser Content Security Policy blocks runtime compilation
> unless `script-src` allows `'unsafe-eval'`. The plugin compiles schemas during
> code generation, so the browser can run the validators without relaxing its
> policy. [AJV guidance on Content Security Policy](https://ajv.js.org/security.html#content-security-policy)

## 🚀 Generate and inspect

Install the CLI and the AJV plugin.

```sh
npm install -D @codegena/oas3-typescript @codegena/oas3-typescript-plugin-ajv
```

To follow the examples below, save the [response matrix example](examples/response-matrices.json)
as `response-matrices.json`.

```sh
npx oas3ts convert response-matrices.json -o generated --mode=separateFiles \
  --plugins=@codegena/oas3-typescript-plugin-ajv
```

In separate-files mode, validators mirror the generated type directories under
`generated/_ajv-validators/`. Their filenames start with `is-`. Single-file
mode writes them to `generated/_ajv-validators/is-types.ts` by default.

To explore the same validators and their references in the Playground, run:

```sh
npx oas3ts graph response-matrices.json --format=web \
  --plugins=@codegena/oas3-typescript-plugin-ajv
```

## Types of generated validators

### Responses and requests (matrix types)

Response validators select a schema by HTTP status and media type. Request
validators accept a media type when the request body declares more than one.

`isResponseGetMixed(value, 200, 'text/plain')` checks the plain-text success
response for `GET /mixed`. A successful check narrows `value` to `string`.

```ts
import {
  isResponseGetMixed,
} from './generated/_ajv-validators/matrix/get-mixed/is-response-get-mixed';

function readText(value: unknown) {
  if (isResponseGetMixed(value, 200, 'text/plain')) {
    return value.toUpperCase();
  }

  throw new Error(isResponseGetMixed.errors?.[0]?.message ?? 'Invalid response');
}

readText('ready'); // 'READY'
```

Omit a selector to try the schemas that match the selector you supplied.

```ts
isResponseGetMixed({ count: 2 }, 200); // true: any media type for 200
isResponseGetMixed({ reason: 'Unauthorized' }, undefined, 'application/json'); // true
isResponseGetMixed('OK', 401, 'text/plain'); // false: this pair is undeclared
```

An unsupported status or media type throws. When at least one alternative has a
schema, a declared media type without a schema accepts any value. The plugin
emits a body guard only when at least one alternative has a schema. Response
status selectors follow the generated response type, which omits statuses
without headers or a body.

### Parameters

- **Body.** Request body schemas produce validators such as
  `isRequestCreatePet`.
- **Path and query.** The plugin validates decoded path and query objects.
  `isQueryParametersGetMixed` checks the query object for
  `GET /mixed`, including required `limit` and optional `includeDetails`.
- **Request headers.** `isRequestHeadersGetMixed` checks the headers for the
  same operation, including required `x-request-id` and optional `x-client`.
- **Response headers.** Pass the response status when the operation declares
  headers for multiple response variants.

Pass decoded values using the field names from the generated TypeScript types.

```ts
import {
  isQueryParametersGetMixed,
} from './generated/_ajv-validators/matrix/get-mixed/is-query-parameters-get-mixed';
import {
  isRequestHeadersGetMixed,
} from './generated/_ajv-validators/matrix/get-mixed/is-request-headers-get-mixed';

isQueryParametersGetMixed({ limit: 10, includeDetails: true }); // true
isQueryParametersGetMixed({ limit: '10' }); // false
isQueryParametersGetMixed.errors?.[0]?.instancePath; // '/limit'

isRequestHeadersGetMixed({ 'x-request-id': 'req-123', 'x-client': 'web' }); // true
isRequestHeadersGetMixed({ 'x-request-id': 'invalid' }); // false
isRequestHeadersGetMixed.errors?.[0]?.instancePath; // '/x-request-id'
```

### Reusable data models

Named models generated from schemas such as `components.schemas.Success` get
their own validators. Schema references are resolved during generation.

```ts
import { isSuccess } from './generated/_ajv-validators/matrix/_common/is-success';

const body: unknown = { count: 2 };
if (isSuccess(body)) {
  console.log(body.count); // 2
}
```

## 🩺 Validation errors

Read `.errors` immediately after the call. It contains the last AJV failure
when all matching validators fail and is cleared after a successful call.

```ts
if (!isResponseGetMixed({ count: 'two' }, 200, 'application/json')) {
  console.log(isResponseGetMixed.errors?.[0]?.instancePath); // '/count'
  console.log(isResponseGetMixed.errors?.[0]?.message); // 'must be integer'
}
```

> [!WARNING]
> Review generation warnings before using validators to reject input. A schema
> compilation failure can produce a guard that accepts every value. An
> unsupported RE2JS pattern makes the guard reject every value for that
> schema or selected response alternative. For OpenAPI
> `type: string, format: binary`, the generated guard checks for a `Blob`.

## Required runtime dependencies

- `ajv` `^8.20.0`
- `ajv-formats` `^2.1.1`
- `re2js` `^2.10.0`

# AJV precompiled validators plugin

> ℹ️ **Note.** This plugin is a part of the [Codegena](https://codegena.dev/docs) project.
> This guide is also published on the Codegena site:
> [AJV validators plugin](https://codegena.dev/docs/guide/plugins/ajv-validators).
> See how Codegena compares with other generators in
> [Comparisons](https://codegena.dev/docs/overview/comparisons), and what is
> coming next in [Roadmap and status](https://codegena.dev/docs/roadmap-and-status).

Once the schemas are extracted from a specification, it seems natural to use them for validation. In reality, it is
not that simple. The most popular and full-featured JSON Schema validator is [AJV](https://ajv.js.org/), and it can't
be used as is under a strict [CSP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP)
because [AJV needs `'unsafe-eval'`](https://ajv.js.org/security.html#content-security-policy). A production-ready application
always has such a policy, so the only way is to use [precompiled AJV validators](https://ajv.js.org/standalone.html).

The Codegena AJV plugin for the TypeScript generator extracts requests, responses, parameters and reusable models,
precompiles AJV validators for them and adds advanced types.

> ⚠️ **Warning.** AJV doesn't cover all of JSON Schema validation. For example, it
> [doesn't support circular references](https://ajv.js.org/security.html#circular-references-in-javascript-objects),
> which are an important part of [Codegena's functionality](https://codegena.dev/docs/core-features/json-schema/references-and-recursion).
> The problem with [Zod](https://codegena.dev/docs/guide/plugins/zod) is even deeper. Test how your schemas check data,
> and don't rely on the validators completely in really complex cases.

## Generate code

Install the TypeScript generator and the plugin:

```sh
npm install -D @codegena/oas3-typescript @codegena/oas3-typescript-plugin-ajv
```

Run the plugin from the [CLI](https://codegena.dev/docs/guide/cli#plugins):

```bash
npx oas3ts convert specs/api.json -o generated \
  --plugins=@codegena/oas3-typescript-plugin-ajv
```

Or from code with the [TypeScript library](https://codegena.dev/docs/guide/typescript-library/learn-the-api):

```typescript
import { jsonSchemaToTypescript } from '@codegena/oas3-typescript';
import AjvValidators from '@codegena/oas3-typescript-plugin-ajv';

await jsonSchemaToTypescript(
  { srcFilePath: 'specs/api.json', mode: 'separateFiles' },
  [new AjvValidators()],
);
```

The generated code needs these runtime dependencies in your project:

- `ajv` `^8.20.0`
- `ajv-formats` `^2.1.1`
- `re2js` `^2.10.0`

## Check requests before sending

You can check the data before sending it. Each request guard works both as a validator and as a type guard: it checks
the value at runtime, and if the value is valid, TypeScript narrows it to the request type. Guards exist for request
bodies and for path and query parameters.

> ℹ️ **Note.** Learn how Codegena turns requests and responses into types in
> [Responses and requests](https://codegena.dev/docs/core-features/openapi/responses-and-requests) and
> [Matrix types](https://codegena.dev/docs/core-features/openapi/matrix-types).

```typescript
import {
  isRequestCreatePet,
} from './generated/_ajv-validators/pets/create-pet/is-request-create-pet';

async function createPet(body: unknown): Promise<void> {
  if (isRequestCreatePet(body)) {
    // Here body is RequestCreatePet, so it can be sent as is
    console.debug('Starting create pet', body.name); // string
    await fetch('/pets', { method: 'POST', body: JSON.stringify(body) });
  }
  else {
    const [error] = isRequestCreatePet.errors ?? [];

    throw new Error(`Invalid pet: ${error?.instancePath} ${error?.message}`);
  }
}

await createPet({ id: '1', name: 'Rex' }); // THROWS Invalid pet: /id must be integer
```

### Address any content type

If the request body has several content types, pass the one you send as the second argument. For example, when
`createPet` also accepts `application/x-www-form-urlencoded` with `name` and `tag`:

```typescript
import {
  isRequestCreatePet,
} from './generated/_ajv-validators/pets/create-pet/is-request-create-pet';

const fields = Object.fromEntries(new FormData(form));

if (isRequestCreatePet(fields, 'application/x-www-form-urlencoded')) {
  // Here fields has name: string and tag?: string
  await fetch('/pets', {
    method: 'POST',
    body: new URLSearchParams(fields),
  });
}
else {
  console.warn(
    'Pet creation was skipped, see details',
    isRequestCreatePet.errors,
  );
}
```

## Guard responses

You can check a response before using it. Each response guard works both as a validator and as a type guard: it checks
the value at runtime, and if the value is valid, TypeScript narrows it with the same
[matrix type](https://codegena.dev/docs/core-features/openapi/matrix-types). Pass the status to check the body of that
status.

```typescript
import {
  isResponseShowPetById,
} from './generated/_ajv-validators/pets/show-pet-by-id/is-response-show-pet-by-id';

async function getPetName(petId: number): Promise<string> {
  const response = await fetch(`/pets/${petId}`);
  const body: unknown = await response.json();

  if (isResponseShowPetById(body, 200)) {
    // Here body is Pet
    return body.name; // string
  }
  else {
    const [error] = isResponseShowPetById.errors ?? [];

    throw new Error(`Invalid pet: ${error?.instancePath} ${error?.message}`);
  }
}

await getPetName(1); // THROWS Invalid pet: /id must be integer, if the body is { id: '1', name: 'Rex' }
```

### Address any status

Pass the status from the response. Each check then narrows the body to the type of that status:

```typescript
import {
  isResponseShowPetById,
} from './generated/_ajv-validators/pets/show-pet-by-id/is-response-show-pet-by-id';

async function describePet(petId: number): Promise<string> {
  const response = await fetch(`/pets/${petId}`);
  const body: unknown = await response.json();
  const { status } = response;

  if (status === 200 && isResponseShowPetById(body, status)) {
    // Here body is Pet
    return `Found ${body.name}`;
  }

  if (status === 404 && isResponseShowPetById(body, status)) {
    // Here body is Error
    return `Not found: ${body.message}`;
  }

  throw new Error(`Unexpected response ${status}`);
}
```

### Address any response content type

If a response has several content types, pass the content type after the status. For example, when `showPetById`
returns `200` as `application/json` or `image/png`:

```typescript
isResponseShowPetById(pet, 200, 'application/json'); // true, pet is Pet
isResponseShowPetById(pet, 200, 'image/png'); // false
isResponseShowPetById(image, 200, 'image/png'); // true, image is Blob
isResponseShowPetById(image, 200, 'application/json'); // false
isResponseShowPetById(pet, 200); // true, pet is Pet | Blob
```

The status comes first, then the media type. Both are optional. Pass `undefined` to skip the status and select only the
media type.

## Validate any reusable model

The plugin also adds a guard for each reusable model from `components.schemas`. Use it for data that doesn't come with
a request or a response, such as a cached value or a message from another window. For example, `isPet` checks a `Pet`:

```typescript
import { isPet } from './generated/_ajv-validators/pets/_common/is-pet';

const cached: unknown = JSON.parse(localStorage.getItem('pet') ?? 'null');

if (isPet(cached)) {
  // Here cached is Pet
  console.log(cached.name); // string
}

isPet({ id: 1, name: 'Rex' }); // true
isPet({ id: '1', name: 'Rex' }); // false, isPet.errors[0] is "/id must be integer"
```

## TypeScript forbids unsupported content types and codes

The guard accepts only the content types that the document declares for the response. Any other literal is a compile
error, so TypeScript catches a mistyped or undocumented content type before the code runs:

```typescript
isResponseShowPetById(pet, 200, 'text/html');
// Argument of type '"text/html"' is not assignable to parameter of type
// '"application/json" | "image/png" | undefined'.
```

## Validation errors

When a check fails, `.errors` on the guard holds the AJV errors. Read it right after the call, because the next call
replaces it:

```typescript
if (!isResponseCreatePet({ id: 1, name: 'Rex' }, 201)) {
  isResponseCreatePet.errors?.[0]?.instancePath; // '/id'
  isResponseCreatePet.errors?.[0]?.message; // 'must be string'
}
```

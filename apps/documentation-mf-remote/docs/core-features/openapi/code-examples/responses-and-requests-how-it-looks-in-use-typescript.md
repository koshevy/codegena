```typescript
// Automatically generated TypeScript type declarations
import type {
  PathParametersCreatePet,
  RequestCreatePet,
  ResponseCreatePet,
} from './generated/pets';

/**
* This is an example of function consuming generated TypeScript type declarations.
* It is usually also provided by plugins.
*/
async function createPet(
  path: PathParametersCreatePet,
  body: RequestCreatePet,
): Promise<ResponseCreatePet<201>> {
  const response = await fetch(`/owners/${path.ownerId}/pets`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  // Return without type guarding: it is bad!
  // But this part is skipped to keep attention on generated type usage.
  return response.json();
}
```

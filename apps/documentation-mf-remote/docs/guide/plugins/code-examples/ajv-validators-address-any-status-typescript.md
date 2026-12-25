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

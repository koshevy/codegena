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

```typescript
import {
  isResponseCreatePet,
} from './generated/_ajv-validators/pets/is-response-create-pet';
import type { Pet } from './generated/pets';

async function readPet(response: Response): Promise<Pet> {
  const body: unknown = await response.json();

  if (response.status !== 201 || !isResponseCreatePet(body, 201)) {
    throw new Error('The pet was not created');
  }

  return body; // Pet
}
```

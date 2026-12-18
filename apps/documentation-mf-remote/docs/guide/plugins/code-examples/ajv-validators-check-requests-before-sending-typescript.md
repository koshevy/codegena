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

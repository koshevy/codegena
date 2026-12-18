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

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

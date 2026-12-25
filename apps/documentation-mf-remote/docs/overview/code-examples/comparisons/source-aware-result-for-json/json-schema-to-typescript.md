```typescript
import { compileFromFile } from 'json-schema-to-typescript';

const result = await compileFromFile('user.json');

console.log(typeof result);
// string
```

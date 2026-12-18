```typescript
import { generate } from 'orval';

const result = await generate({ input: 'openapi.json', output: 'api.ts' });

console.log(result);
// undefined
```

```typescript
import { createClient } from '@hey-api/openapi-ts';

const [context] = await createClient({
  input: 'openapi.yaml',
  output: 'generated',
  dryRun: true,
});

context.gen.symbols
  .query({ resource: 'definition' })
  .forEach(({ name, meta }) => {
    console.log(name, meta?.resourceId);
  });
// User #/components/schemas/User
// UserRole #/components/schemas/UserRole
```

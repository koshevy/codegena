```typescript
import { pluginTs } from '@kubb/plugin-ts';
import { createKubb } from 'kubb';

const { files } = await createKubb({
  input: 'openapi.json',
  output: { path: 'generated' },
  plugins: [pluginTs()],
}).build();

files.flatMap(({ sources }) => sources).forEach(({ name, pointer }) => {
  console.log(name, pointer);
});
// User #/components/schemas/User
// UserRole #/components/schemas/UserRole
```

```typescript
import { convertSourceToGraphInWorker } from '@codegena/graph-core/conversion';

const graph = await convertSourceToGraphInWorker({
  worker: new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' }),
  sourceFileId,
  sourceText,
  signal: abortController.signal,
});
```

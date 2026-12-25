```typescript
import { convertSourceToGraphInWorker } from '@codegena/graph-core/conversion';
import { Playground } from '@codegena/playground-ui/playground';

const sourceText = await fetch('/specifications/api.json').then((response) => response.text());

const graph = await convertSourceToGraphInWorker({
  worker: new Worker(new URL('./conversion-worker.ts', import.meta.url), { type: 'module' }),
  sourceFileId: 'api.json',
  sourceText,
});

// <Playground
//   graph={graph}
//   sourceSchemaText={sourceText}
// />
```

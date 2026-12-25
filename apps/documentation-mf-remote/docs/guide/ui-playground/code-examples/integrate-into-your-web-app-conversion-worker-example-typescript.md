```typescript
import { startGraphConversionWorker } from '@codegena/graph-core/conversion';
import { TypescriptParserVisitor } from '@codegena/oas3-typescript';

startGraphConversionWorker([new TypescriptParserVisitor()]);
```

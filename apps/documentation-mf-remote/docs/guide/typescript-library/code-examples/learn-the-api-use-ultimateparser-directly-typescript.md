```typescript
import { extractTransitiveNodesFromSchema } from '@codegena/oas3-core/transitive-parser';
import { UltimateParser } from '@codegena/oas3-core/ultimate-parser';
import { TypescriptParserVisitor } from '@codegena/oas3-typescript';

const nodes = extractTransitiveNodesFromSchema({ srcFilePath: 'specs/api.json' });
const visitor = new TypescriptParserVisitor();
const parser = new UltimateParser([visitor]);

const groups = await parser.renderAllTransitiveNodesGrouped(visitor, nodes);
```

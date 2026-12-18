```typescript
import { readFile } from 'node:fs/promises';

import { InputData, JSONSchemaInput, quicktype } from 'quicktype-core';

const schema = new JSONSchemaInput(undefined);
const inputData = new InputData();

await schema.addSource({ name: 'User', schema: await readFile('user.json', 'utf8') });
inputData.addInput(schema);

const result = await quicktype({ inputData, lang: 'typescript' });

console.log(Object.keys(result), result.annotations);
// ['lines', 'annotations'] []
```

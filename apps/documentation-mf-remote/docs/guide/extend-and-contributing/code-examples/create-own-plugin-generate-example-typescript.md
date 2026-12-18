```typescript
import { jsonSchemaToTypescript } from '@codegena/oas3-typescript';

import CopyrightParserVisitor from './copyright-parser-visitor';

const copyrightText = [
  'This code is generated automatically from SuperCompany\'s own API specification.',
  'It is the property of SuperCompany, the result of its employees\' work',
  'and its intellectual property.',
].join('\n');

const groups = await jsonSchemaToTypescript(
  { srcFilePath: 'specs/api.json', mode: 'separateFiles' },
  [new CopyrightParserVisitor({ copyrightText })],
);
```

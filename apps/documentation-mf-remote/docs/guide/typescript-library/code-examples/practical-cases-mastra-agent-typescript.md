```typescript
import { Agent } from '@mastra/core/agent';

import { findApiTypes, getApiType } from './codegena-tools';

export const httpClientAgent = new Agent({
  id: 'http-client-agent',
  name: 'HTTP client agent',
  instructions: [
    'You write the HTTP client layer of a TypeScript app.',
    'API types are already generated in src/generated. Never write them yourself.',
    'Find them with find-api-types, read them with get-api-type and import them from their files.',
  ].join(' '),
  model: 'anthropic/claude-sonnet-5-5',
  tools: { findApiTypes, getApiType },
});

const response = await httpClientAgent.generate('Add a function that loads a pet by its ID.');

console.log(response.text);
```

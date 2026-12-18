```typescript
import { readFile } from 'node:fs/promises';

import { convertSourceToGraph } from '@codegena/graph-core/conversion';
import { TypescriptParserVisitor } from '@codegena/oas3-typescript';

// The first folder of a declaration is its tag. Types shared by several tags go to _common.
const shared = '_common';
const threshold = 0.75;

// Generate the result as a graph of files, declarations and references
const graph = await convertSourceToGraph({
  sourceFileId: 'api.json',
  sourceText: await readFile('specs/api.json', 'utf8'),
  includeRedundantReferences: true, // keep every reference edge
}, [new TypescriptParserVisitor()]);

const domainOf = new Map(graph.nodes.flatMap(({ data, id }) => (
  data.kind === 'item' && id.includes('/') ? [[id, id.split('/')[0]] as const] : []
)));

const relations = new Map<string, number>();

graph.edges.forEach(({ data, source, target }) => {
  const from = domainOf.get(source);
  const to = domainOf.get(target);

  if (data.relation === 'reference' && from && to) {
    const relation = `${from} -> ${to}`;

    relations.set(relation, (relations.get(relation) ?? 0) + 1);
  }
});

const violations = [...relations.keys()].filter((relation) => {
  const [from, to] = relation.split(' -> ');

  return from !== to && to !== shared;
});

const coupled = [...new Set(domainOf.values())]
  .filter((domain) => domain !== shared)
  .map((domain) => {
    const own = relations.get(`${domain} -> ${domain}`) ?? 0;
    const fromShared = relations.get(`${domain} -> ${shared}`) ?? 0;

    return { domain, ratio: fromShared / ((own + fromShared) || 1) };
  })
  .filter(({ ratio }) => ratio > threshold);
// GitHub REST API: violations is [], coupled lists 8 of 45 domains,
// such as apps (0.80) and orgs (0.76)
```

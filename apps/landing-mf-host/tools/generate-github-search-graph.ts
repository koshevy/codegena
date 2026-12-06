import { readFile, writeFile } from 'node:fs/promises';

const specificationName = 'oas3-api-github-com.json';

async function generateGithubSearchGraph(): Promise<void> {
  const sourceSchemaText = await readFile(
    require.resolve(`@codegena/oas3-example-specs/${specificationName}`),
    'utf8',
  );

  const [graphCore, conversion, visitor] = await Promise.all([
    import('@codegena/graph-core'),
    import('@codegena/graph-core/conversion'),
    import('@codegena/oas3-visitor-typescript'),
  ]);

  const graph = await conversion.convertSourceToGraph({
    sourceFileId: specificationName,
    sourceText: sourceSchemaText,
  }, [new visitor.TypescriptParserVisitor()]);
  const serializable = graphCore.mapGraphPayloadToWorkerPayload(graph);
  const serializedGraph = JSON.stringify(serializable);

  await writeFile(
    'apps/landing-mf-host/src/assets/github-search-graph.json',
    serializedGraph,
  );

  const summary = {
    bytes: Buffer.byteLength(serializedGraph),
    edges: graph.edges.length,
    logs: graph.logs.length,
    nodes: graph.nodes.length,
  };

  process.stdout.write(`${JSON.stringify(summary)}\n`);
}

void generateGithubSearchGraph();

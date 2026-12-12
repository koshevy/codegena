import { convertSourceToGraph } from '@codegena/graph-core/conversion';
import { TypescriptParserVisitor } from '@codegena/oas3-visitor-typescript';

import { readExampleFixture } from './read-example-fixture';

const sourceFileId = 'json-schema-from-internet-jsonrpc-request-2.0.jsonc';
const sourceText = await readExampleFixture(sourceFileId);

export const graph = await convertSourceToGraph({
  sourceFileId,
  sourceText,
}, [new TypescriptParserVisitor()]);

export default graph;

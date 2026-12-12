import { convertSourceToGraph } from '@codegena/graph-core/conversion';
import { TypescriptParserVisitor } from '@codegena/oas3-visitor-typescript';

import { readExampleFixture } from './read-example-fixture';

const sourceFileId = 'core-vocabulary-meta-schema.jsonc';
const sourceText = await readExampleFixture(sourceFileId);

export const graph = await convertSourceToGraph({
  mode: 'singleFile',
  sourceFileId,
  sourceText,
}, [new TypescriptParserVisitor()]);

export default graph;

# @codegena/graph-core

Converts Codegena result groups into connected graph nodes for generated files
and declarations. Each declaration retains its text, JSONC source location,
programming language, declaration category, identifier, and generically typed
AST without a dependency on a specific language's AST package.

The public contract is split by concept: `graph-payload.ts` defines the whole
graph, `graph-payload-node.ts` defines nodes, the adjacent group and item data
files define their contents, and `graph-payload-edge.ts` defines relations.
`create-graph-payload.ts` contains the conversion function; `index.ts` exports
the public API.

The graph represents [React Flow sub-flows](https://reactflow.dev/learn/layouting/sub-flows):
each result group is a parent container, and each grouped result is a child
constrained inside that container. The payload has no positions or dimensions;
the view computes its layout. `import` edges connect containers, while
`reference` edges connect declarations when an import alone does not express
their relationship.
Declaration node IDs use the finalized identifier, such as
`position-array.ts::PositionArray`.

## Convert schema text

Pass an array of visitors implementing `UltimateParserVisitor` from
`@codegena/oas3-core/ultimate-parser` as the second argument to
`convertSourceToGraph(input, visitors)`. Each visitor renders the same parsed schema.
Graph Core connects the resulting groups and attaches source diagnostics.

A dedicated worker calls `startGraphConversionWorker(visitors)` with its own
visitor instances. The client calls `convertSourceToGraphInWorker({ worker,
sourceFileId, sourceText })`. Only the input data crosses the worker boundary.
The client terminates the worker after conversion or cancellation.

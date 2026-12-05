import type { AnalysisGraph } from './analysis-graph-schema';
import type { DeclarationInspection, FileInspection } from './analysis-report';

function adjacent(
  edges: AnalysisGraph['imports'],
  id: string,
): { incoming: string[]; outgoing: string[] } {
  const incoming = edges.filter(([, target]) => target === id)
    .map(([source]) => source).toSorted();

  const outgoing = edges.filter(([source]) => source === id)
    .map(([, target]) => target).toSorted();

  return { incoming, outgoing };
}

export function inspectGraph(
  graph: AnalysisGraph,
  selector: string,
): FileInspection | DeclarationInspection {
  if (graph.files.includes(selector)) {
    const files = adjacent(graph.imports, selector);
    const items = graph.declarations.filter((item) => item.file === selector);
    const ids = new Set(items.flatMap((item) => item.diagnosticIds));

    return {
      kind: 'file',
      id: selector,
      declarations: items.map((item) => item.id),
      imports: files.outgoing,
      importedBy: files.incoming,
      diagnostics: graph.diagnostics.filter((_, index) => ids.has(index)),
    };
  }

  const field = selector.includes('::') ? 'id' : 'name';
  const matches = graph.declarations.filter((item) => item[field] === selector);

  if (!matches.length) throw new Error(`No file or declaration matches "${selector}".`);

  if (matches.length > 1) {
    const ids = matches.map((item) => item.id).toSorted().join('\n  ');

    throw new Error(`Ambiguous declaration "${selector}". Use a qualified ID:\n  ${ids}`);
  }

  const [declaration] = matches;
  const { incoming, outgoing } = adjacent(graph.references, declaration.id);

  return {
    kind: 'declaration',
    id: declaration.id,
    file: declaration.file,
    type: declaration.type,
    source: declaration.source,
    references: outgoing,
    referencedBy: incoming,
    diagnostics: declaration.diagnosticIds.map((index) => graph.diagnostics[index]),
  };
}

import type { AnalysisGraph } from './analysis-graph-schema';
import type { AnalysisSummary } from './analysis-report';

function mapImportedFile(
  [file, imports]: [string, AnalysisGraph['imports']],
): AnalysisSummary['mostImported'][number] {
  return { file, importedBy: imports.length };
}

export function summarizeGraph(graph: AnalysisGraph): AnalysisSummary {
  const importedBy = Map.groupBy(graph.imports, ([, target]) => target);
  const mostImported = [...importedBy].map((entry) => mapImportedFile(entry))
    .toSorted((a, b) => b.importedBy - a.importedBy || a.file.localeCompare(b.file));

  return {
    kind: 'summary',
    files: graph.files.length,
    declarations: graph.declarations.length,
    imports: graph.imports.length,
    warnings: graph.diagnostics.filter(({ level }) => level === 'warn').length,
    mostImported,
    diagnostics: graph.diagnostics,
  };
}

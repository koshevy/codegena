import type { AnalysisDiagnostic, AnalysisGraph } from './analysis-graph-schema';

export interface AnalysisSummary {
  kind: 'summary';
  files: number;
  declarations: number;
  imports: number;
  warnings: number;
  mostImported: { file: string; importedBy: number }[];
  diagnostics: AnalysisDiagnostic[];
}

export interface FileInspection {
  kind: 'file';
  id: string;
  declarations: string[];
  imports: string[];
  importedBy: string[];
  diagnostics: AnalysisDiagnostic[];
}

export interface DeclarationInspection {
  kind: 'declaration';
  id: string;
  file: string;
  type: AnalysisGraph['declarations'][number]['type'];
  source: AnalysisGraph['declarations'][number]['source'];
  references: string[];
  referencedBy: string[];
  diagnostics: AnalysisDiagnostic[];
}

export type AnalysisReport = AnalysisSummary | FileInspection | DeclarationInspection;

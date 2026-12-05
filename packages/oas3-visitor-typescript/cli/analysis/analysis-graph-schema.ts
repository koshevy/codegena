import * as z from 'zod/mini';

const location = z.object({ fileName: z.string(), line: z.int(), col: z.int() });
const relation = z.tuple([z.string(), z.string()]);

const diagnostic = z.object({
  level: z.string(),
  message: z.string(),
  source: z.optional(location),
});

const declaration = z.object({
  id: z.string(),
  name: z.optional(z.string()),
  file: z.string(),
  type: z.enum([
    'Interface', 'Namespace', 'Union', 'Intersection', 'Array',
    'Record', 'Literal', 'Scalar', 'Alias',
  ]),
  source: location,
  diagnosticIds: z.array(z.uint32()),
});

export const analysisGraphSchema = z.object({
  files: z.array(z.string()),
  declarations: z.array(declaration),
  imports: z.array(relation),
  references: z.array(relation),
  diagnostics: z.array(diagnostic),
});

export type AnalysisGraph = z.infer<typeof analysisGraphSchema>;
export type AnalysisDiagnostic = z.infer<typeof diagnostic>;

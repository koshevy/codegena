import ansiColors from 'ansi-colors';
import { AsciiTable3 } from 'ascii-table3';
import { stripVTControlCharacters } from 'node:util';

import type { AnalysisDiagnostic } from './analysis-graph-schema';
import type { AnalysisReport } from './analysis-report';

const previewLimit = 5;
const colors = ansiColors.create();
const forceColor = process.env['FORCE_COLOR'];
const hasColorTerminal = !!process.stdout.isTTY && process.env['TERM'] !== 'dumb';

colors.enabled = !process.env['NO_COLOR']
  && (forceColor === undefined ? hasColorTerminal : forceColor !== '0');

const diagnosticColors = new Map([
  ['warn', colors.yellow],
  ['error', colors.red],
  ['fatal', colors.red],
  ['info', colors.cyan],
]);

type TableRow = (string | number)[];

function formatTable(
  title: string,
  headings: string[],
  rows: TableRow[],
  columnLimits: number[] = [],
): string {
  const table = new AsciiTable3(colors.bold(title));

  table.setHeading(...headings)
    .setHeadingAlignLeft()
    .addRowMatrix(rows);

  columnLimits.forEach((limit, index) => {
    const available = limit - 2 * table.getCellMargin();
    const needsWrap = rows.some((row) => (
      stripVTControlCharacters(String(row[index])).length > available
    ));

    if (needsWrap) table.setWidth(index + 1, limit).setWrapped(index + 1);
  });

  const text = table.toString();

  if (text.isWellFormed()) return text.trimEnd();

  // ascii-table3 can split a surrogate pair when hard-wrapping a long identifier.
  return table.setWidths([]).toString().trimEnd();
}

function relationRows(label: string, targets: string[]): TableRow[] {
  return targets.map((target, index) => [index === 0 ? label : '', target]);
}

function diagnosticRow({ level, source, message }: AnalysisDiagnostic): TableRow {
  const colorLevel = diagnosticColors.get(level) ?? colors.dim;
  const location = source ? `${source.fileName}:${source.line}:${source.col}` : '';

  return [colorLevel(level), location, message.replaceAll(/\s+/g, ' ')];
}

/**
 * Render a terminal report with wrapped cells and a short diagnostics preview.
 */
export function formatAnalysisReport(report: AnalysisReport): string {
  const width = Math.max(32, Math.min(process.stdout.columns || 80, 120));
  const sections: string[] = [];

  switch (report.kind) {
    case 'summary': {
      const warningLabel = report.warnings > 0
        ? colors.yellow('Conversion warnings')
        : 'Conversion warnings';

      sections.push(formatTable('Summary', ['Metric', 'Count'], [
        ['Generated files', report.files],
        ['Declarations', report.declarations],
        ['File imports', report.imports],
        [warningLabel, report.warnings],
      ]));

      const ranking = report.mostImported.slice(0, previewLimit)
        .map(({ file, importedBy }) => [importedBy, colors.cyan(file)]);

      if (ranking.length) {
        sections.push(formatTable(
          'Most imported files', ['Importers', 'File'], ranking, [11, width - 14],
        ));
      }
      break;
    }
    case 'file':
      sections.push(formatTable('File inspection', ['Field', 'Value'], [
        ['File', colors.cyan(report.id)],
        ...relationRows('Declarations', report.declarations),
        ...relationRows('Imports', report.imports),
        ...relationRows('Imported by', report.importedBy),
      ], [15, width - 18]));
      break;

    case 'declaration': {
      const { fileName, line, col } = report.source;

      sections.push(formatTable('Declaration inspection', ['Field', 'Value'], [
        ['Declaration', colors.cyan(report.id)],
        ['Kind', report.type],
        ['Source', `${fileName}:${line}:${col}`],
        ...relationRows('References', report.references),
        ...relationRows('Referenced by', report.referencedBy),
      ], [15, width - 18]));
      break;
    }
  }

  const diagnostics = report.diagnostics.slice(0, previewLimit)
    .map((diagnostic) => diagnosticRow(diagnostic));

  if (diagnostics.length) {
    const sourceWidth = Math.floor(width / 3);

    sections.push(formatTable(
      'Diagnostics', ['Level', 'Source', 'Message'], diagnostics,
      [7, sourceWidth, width - sourceWidth - 11],
    ));
  }

  const omitted = report.diagnostics.length - diagnostics.length;

  if (omitted > 0) {
    sections.push(`… ${omitted} more. Use --format json for all diagnostics.`);
  }

  return sections.join('\n\n');
}

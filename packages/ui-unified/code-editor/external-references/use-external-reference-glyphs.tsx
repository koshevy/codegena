import {
  type ReactElement,
  type ReactNode,
  useEffect,
  useMemo,
  useState,
} from 'react';

import type { CodeEditorExternalReference } from './code-editor-external-reference';
import { ExternalReferenceActions } from './external-reference-actions';
import { ExternalReferenceButton } from './external-reference-button';
import type { LocatedExternalReference } from './read-external-references';
import type { CodeEditorGlyph } from '../code-editor-glyph';

interface ParsedReferences {
  references: LocatedExternalReference[];
  source: string;
}

function renderReferenceGlyph(
  references: LocatedExternalReference[],
  declaration: ReactNode,
  onReferenceClick: (reference: CodeEditorExternalReference) => void,
  getReferencePath?: (moduleSpecifier: string) => string | undefined,
): ReactElement {
  const shouldGroupActions = references.length > 1 || Boolean(declaration);

  const renderedGroupedActions = shouldGroupActions && (
    <ExternalReferenceActions
      declaration={declaration}
      getReferencePath={getReferencePath}
      onReferenceClick={onReferenceClick}
      references={references}
    />
  );

  return renderedGroupedActions || (
    <ExternalReferenceButton
      getReferencePath={getReferencePath}
      onReferenceClick={onReferenceClick}
      reference={references[0]}
    />
  );
}

export function useExternalReferenceGlyphs(
  source: string,
  glyphs: readonly CodeEditorGlyph[] | undefined,
  onReferenceClick?: (reference: CodeEditorExternalReference) => void,
  getReferencePath?: (moduleSpecifier: string) => string | undefined,
): readonly CodeEditorGlyph[] | undefined {
  const [parsed, setParsed] = useState<ParsedReferences>();
  const isEnabled = onReferenceClick !== undefined;

  useEffect(() => {
    if (!isEnabled) {
      return;
    }

    let isActive = true;

    void import('./read-external-references').then(({ readExternalReferences }) => {
      if (isActive) {
        setParsed({ references: readExternalReferences(source), source });
      }
    }).catch(() => {
      // An unavailable optional chunk must leave the editor usable.
    });

    return () => {
      isActive = false;
    };
  }, [
    isEnabled,
    source,
  ]);

  return useMemo(() => {
    if (!onReferenceClick || parsed?.source !== source || !parsed.references.length) {
      return glyphs;
    }

    const glyphsByLine = new Map(glyphs?.map(({ content, line }) => [line, content]));
    const referencesByLine = Map.groupBy(parsed.references, ({ line }) => line);

    referencesByLine.forEach((references, line) => {
      glyphsByLine.set(line, renderReferenceGlyph(
        references,
        glyphsByLine.get(line),
        onReferenceClick,
        getReferencePath,
      ));
    });

    return Array.from(glyphsByLine, ([line, content]) => ({ content, line }));
  }, [
    getReferencePath,
    glyphs,
    onReferenceClick,
    parsed,
    source,
  ]);
}

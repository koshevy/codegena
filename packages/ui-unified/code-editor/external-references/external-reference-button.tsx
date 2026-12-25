import Tooltip from '@mui/material/Tooltip';
import { type MouseEvent, type ReactElement, useCallback } from 'react';

import {
  type CodeEditorExternalReference,
  getNpmPackageName,
  isRelativeModuleSpecifier,
} from './code-editor-external-reference';
import { ExternalRelationTypeIcon } from '../../icons/external-relation-type-icon';
import { CodeEditorGlyphButtonStyles } from '../code-editor-glyph-button.styles';

interface ExternalReferenceButtonProps {
  getReferencePath?: (moduleSpecifier: string) => string | undefined;
  onReferenceClick: (reference: CodeEditorExternalReference) => void;
  reference: CodeEditorExternalReference;
  showLabel?: boolean;
}

export function ExternalReferenceButton({
  getReferencePath,
  onReferenceClick,
  reference,
  showLabel = false,
}: ExternalReferenceButtonProps): ReactElement {
  const { moduleSpecifier, relationType } = reference;
  const packageName = getNpmPackageName(moduleSpecifier);
  const iconType = packageName ? 'package' : relationType;

  const isLocalFile = isRelativeModuleSpecifier(moduleSpecifier);
  const moduleLabel = isLocalFile ? 'Explore file' : 'Explore module';
  const referencePath = isLocalFile ? getReferencePath?.(moduleSpecifier) : undefined;
  const label = packageName
    ? `Explore package ${packageName}`
    : `${moduleLabel} ${referencePath ?? moduleSpecifier}`;

  const handleClick = useCallback((event: MouseEvent<HTMLButtonElement>): void => {
    event.stopPropagation();
    onReferenceClick(reference);
  }, [
    onReferenceClick,
    reference,
  ]);

  const renderedLabel = showLabel && label;

  return (
    <Tooltip title={label}>
      <CodeEditorGlyphButtonStyles
        aria-label={label}
        onClick={handleClick}
        type="button"
      >
        <ExternalRelationTypeIcon relationType={iconType} />
        {renderedLabel}
      </CodeEditorGlyphButtonStyles>
    </Tooltip>
  );
}

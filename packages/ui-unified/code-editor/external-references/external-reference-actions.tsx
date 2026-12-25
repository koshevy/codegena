import Popover from '@mui/material/Popover';
import Tooltip from '@mui/material/Tooltip';
import {
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  useCallback,
  useState,
} from 'react';

import {
  type CodeEditorExternalReference,
  getNpmPackageName,
} from './code-editor-external-reference';
import { ExternalReferenceActionsStyles } from './external-reference-actions.styles';
import { ExternalReferenceButton } from './external-reference-button';
import type { LocatedExternalReference } from './read-external-references';
import { ExternalRelationTypeIcon } from '../../icons/external-relation-type-icon';
import { CodeEditorGlyphButtonStyles } from '../code-editor-glyph-button.styles';

interface ExternalReferenceActionsProps {
  declaration: ReactNode;
  getReferencePath?: (moduleSpecifier: string) => string | undefined;
  onReferenceClick: (reference: CodeEditorExternalReference) => void;
  references: LocatedExternalReference[];
}

export function ExternalReferenceActions({
  declaration,
  getReferencePath,
  onReferenceClick,
  references,
}: ExternalReferenceActionsProps): ReactElement {
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);
  const isOpen = anchor !== null;

  const [primaryReference] = references;
  const iconType = getNpmPackageName(primaryReference.moduleSpecifier)
    ? 'package'
    : primaryReference.relationType;

  const label = `Explore module references on line ${primaryReference.line}`;

  const showActions = useCallback((event: MouseEvent<HTMLButtonElement>): void => {
    event.stopPropagation();
    setAnchor(event.currentTarget);
  }, []);

  const closeActions = useCallback((): void => {
    setAnchor(null);
  }, []);

  const renderedActions = references.map((reference) => (
    <ExternalReferenceButton
      key={reference.column}
      getReferencePath={getReferencePath}
      onReferenceClick={onReferenceClick}
      reference={reference}
      showLabel
    />
  ));

  return (
    <>
      <Tooltip title={label}>
        <CodeEditorGlyphButtonStyles
          aria-expanded={isOpen}
          aria-haspopup="dialog"
          aria-label={label}
          onClick={showActions}
          type="button"
        >
          <ExternalRelationTypeIcon relationType={iconType} />
        </CodeEditorGlyphButtonStyles>
      </Tooltip>
      <Popover
        anchorEl={anchor}
        anchorOrigin={{ horizontal: 'right', vertical: 'top' }}
        onClose={closeActions}
        open={isOpen}
        slotProps={{
          paper: {
            'aria-label': label,
            'aria-modal': true,
            'role': 'dialog',
          },
        }}
      >
        <ExternalReferenceActionsStyles onClickCapture={closeActions}>
          {renderedActions}
          {declaration}
        </ExternalReferenceActionsStyles>
      </Popover>
    </>
  );
}

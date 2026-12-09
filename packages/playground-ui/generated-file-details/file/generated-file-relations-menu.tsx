import { CountBadge } from '@codegena/ui-unified/counts';
import { ContextMenu, useMenuAnchor } from '@codegena/ui-unified/menus';
import { GraphStar } from 'lucide-react';
import { type ReactElement, useCallback } from 'react';

import { useFileRelationsMenuItems } from './use-file-relations-menu-items';
import type {
  GeneratedFileRelatedSelectionHandler,
} from '../generated-file-related-selection-handler';
import type { GeneratedFileRelations } from '../get-generated-file-relations';

interface GeneratedFileRelationsMenuProps {
  fileId: string;
  fileName: string;
  onSelectRelatedFiles: GeneratedFileRelatedSelectionHandler;
  relations: GeneratedFileRelations;
}

function describeRelations(relations: GeneratedFileRelations, count: number): string {
  const fileLabel = count === 1 ? 'file' : 'files';

  if (relations.reference.size === 0) {
    return `${count} ${fileLabel} linked by imports or re-exports`;
  }

  if (relations.import.size === 0) {
    return `${count} ${fileLabel} linked by declaration references`;
  }

  return `${count} related ${fileLabel}`;
}

export function GeneratedFileRelationsMenu({
  fileId,
  fileName,
  onSelectRelatedFiles,
  relations,
}: GeneratedFileRelationsMenuProps): ReactElement {
  const {
    anchor,
    handleClose,
    handleOpen,
  } = useMenuAnchor();

  const handleExplore = useCallback((relatedFileIds: readonly string[]): void => {
    onSelectRelatedFiles(fileId, relatedFileIds);
  }, [
    fileId,
    onSelectRelatedFiles,
  ]);

  const {
    items,
    relatedIds,
  } = useFileRelationsMenuItems(relations, handleExplore);

  const handleExploreAll = useCallback((): void => {
    handleExplore([...relatedIds]);
  }, [
    handleExplore,
    relatedIds,
  ]);

  const count = relatedIds.size;
  const hasMenu = items.length > 0;
  const relationLabel = count === 1 ? 'relation' : 'relations';
  const badgeLabel = `Explore ${count} external ${relationLabel} for ${fileName}`;

  const tooltipTitle = `${describeRelations(relations, count)}. Click to explore.`;

  const renderedMenu = hasMenu && (
    <ContextMenu
      anchor={anchor}
      anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      ariaLabel="External relations"
      items={items}
      onClose={handleClose}
      transformOrigin={{ horizontal: 'right', vertical: 'top' }}
    />
  );

  return (
    <>
      <CountBadge
        ariaExpanded={hasMenu ? !!anchor : undefined}
        ariaHasPopup={hasMenu ? 'menu' : undefined}
        icon={GraphStar}
        label={count}
        onClick={hasMenu ? handleOpen : handleExploreAll}
        statusLabel={badgeLabel}
        tooltipTitle={tooltipTitle}
      />
      {renderedMenu}
    </>
  );
}

import type { ContextMenuItem } from '@codegena/ui-unified/menus';
import { FileInput, FileOutput, GraphStar, type LucideIcon } from 'lucide-react';
import { useMemo } from 'react';

import type { GeneratedFileRelations } from '../get-generated-file-relations';

function createExploreMenuItem(
  kind: 'all' | 'referred' | 'imported',
  fileIds: ReadonlySet<string>,
  Icon: LucideIcon,
  onExplore: (fileIds: readonly string[]) => void,
): ContextMenuItem {
  const { size } = fileIds;
  const qualifier = kind === 'all' ? `all ${size} related` : `${size} ${kind}`;
  const fileLabel = size === 1 ? 'file' : 'files';

  const renderedIcon = <Icon aria-hidden />;

  return {
    icon: renderedIcon,
    id: kind,
    label: `Explore with ${qualifier} ${fileLabel}`,
    onSelect: () => onExplore([...fileIds]),
  };
}

export function useFileRelationsMenuItems(
  relations: GeneratedFileRelations,
  onExplore: (fileIds: readonly string[]) => void,
): { relatedIds: ReadonlySet<string>; items: ContextMenuItem[] } {
  return useMemo(() => {
    const {
      import: imports,
      reference: references,
    } = relations;

    if (imports.size === 0) {
      return { relatedIds: references, items: [] };
    }

    if (references.size === 0) {
      return { relatedIds: imports, items: [] };
    }

    const relatedIds = new Set([...references, ...imports]);

    return {
      relatedIds,
      items: [
        createExploreMenuItem('all', relatedIds, GraphStar, onExplore),
        createExploreMenuItem('referred', references, FileOutput, onExplore),
        createExploreMenuItem('imported', imports, FileInput, onExplore),
      ],
    };
  }, [
    onExplore,
    relations,
  ]);
}

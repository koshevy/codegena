import type { usePlaygroundNavigation } from '@codegena/playground-ui/navigation';
import type { usePlaygroundGraphSearchSelection } from '@codegena/playground-ui/search';
import { useCallback } from 'react';

import type { PlaygroundMobilePanel } from './playground-mobile-panel-switcher';

type SearchHandler = ReturnType<typeof usePlaygroundGraphSearchSelection>;
type SourceHandler = ReturnType<typeof usePlaygroundNavigation>['handleNavigateToSource'];

export function usePlaygroundMobileNavigation(
  handleGraphSearchSelect: SearchHandler,
  handleNavigateToSource: SourceHandler,
  setMobilePanel: (panel: PlaygroundMobilePanel) => void,
): {
  handleMobileSearch: SearchHandler;
  handleMobileSource: SourceHandler;
} {
  const handleMobileSearch = useCallback<typeof handleGraphSearchSelect>((item) => {
    handleGraphSearchSelect(item);

    if (item.kind === 'spec-snippet') {
      setMobilePanel('source');
    }
    else if (item.kind !== 'warning') {
      setMobilePanel('navigate');
    }
  }, [
    handleGraphSearchSelect,
    setMobilePanel,
  ]);

  const handleMobileSource = useCallback<typeof handleNavigateToSource>((...args) => {
    handleNavigateToSource(...args);
    setMobilePanel('source');
  }, [
    handleNavigateToSource,
    setMobilePanel,
  ]);

  return { handleMobileSearch, handleMobileSource };
}

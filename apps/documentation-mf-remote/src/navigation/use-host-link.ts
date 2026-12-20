import { type MouseEvent, useCallback, useContext } from 'react';
import { useLocation } from 'react-router-dom';

import { DocumentationHostContext } from './documentation-host-context';

export function useHostLink(
  path: string,
  onClick?: (event: MouseEvent<HTMLAnchorElement>) => void,
): (event: MouseEvent<HTMLAnchorElement>) => void {
  const { navigation } = useContext(DocumentationHostContext);
  const { search } = useLocation();

  return useCallback((event): void => {
    onClick?.(event);

    const keepNativeAction = event.defaultPrevented
      || event.button !== 0
      || event.altKey
      || event.ctrlKey
      || event.metaKey
      || event.shiftKey
      || (!navigation && !search);

    if (keepNativeAction) {
      return;
    }

    event.preventDefault();

    const destination = path + search;

    if (navigation) {
      navigation.navigate(destination);
    }
    else {
      window.location.assign(destination);
    }
  }, [
    navigation,
    onClick,
    path,
    search,
  ]);
}

import { type MouseEvent, useCallback, useState } from 'react';
import { useLinkClickHandler, useLocation, useNavigate } from 'react-router-dom';

import { type DemoOption, getPlaygroundPath } from '../../playground-examples';

export function usePlaygroundNavigation(): {
  handleCloseMenu: () => void;
  handleHomeLink: (event: MouseEvent<HTMLAnchorElement>) => void;
  handleOpenMenu: () => void;
  handleReturn: () => void;
  handleSelectExample: (choice: DemoOption) => void;
  homeHref: string;
  isMenuOpen: boolean;
} {
  const navigate = useNavigate();
  const { search } = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const homeHref = '/' + search;
  const navigateHome = useLinkClickHandler<HTMLAnchorElement>(homeHref);

  const handleOpenMenu = useCallback((): void => {
    setIsMenuOpen(true);
  }, []);

  const handleCloseMenu = useCallback((): void => {
    setIsMenuOpen(false);
  }, []);

  const handleSelectExample = useCallback((choice: DemoOption): void => {
    setIsMenuOpen(false);
    void navigate(`${getPlaygroundPath(choice.specUrl)}${search}`);
  }, [
    navigate,
    search,
  ]);

  const handleReturn = useCallback((): void => {
    setIsMenuOpen(false);
    void navigate(homeHref);
  }, [
    homeHref,
    navigate,
  ]);

  const handleHomeLink = useCallback((event: MouseEvent<HTMLAnchorElement>): void => {
    if (!event.defaultPrevented) {
      navigateHome(event);
    }
  }, [navigateHome]);

  return {
    handleCloseMenu,
    handleHomeLink,
    handleOpenMenu,
    handleReturn,
    handleSelectExample,
    homeHref,
    isMenuOpen,
  };
}

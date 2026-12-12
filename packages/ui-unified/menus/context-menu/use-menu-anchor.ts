import { type MouseEvent, useCallback, useState } from 'react';

export function useMenuAnchor(): {
  anchor: HTMLElement | null;
  handleClose: () => void;
  handleOpen: (event: MouseEvent<HTMLElement>) => void;
} {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);

  const handleOpen = useCallback((event: MouseEvent<HTMLElement>): void => {
    setAnchor(event.currentTarget);
  }, []);

  const handleClose = useCallback((): void => {
    setAnchor(null);
  }, []);

  return { anchor, handleClose, handleOpen };
}

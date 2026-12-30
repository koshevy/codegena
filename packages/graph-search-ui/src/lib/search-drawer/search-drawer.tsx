import Box from '@mui/material/Box';
import useMediaQuery from '@mui/material/useMediaQuery';
import {
  type KeyboardEvent,
  type ReactElement,
  type TouchEvent,
  useCallback,
  useRef,
} from 'react';

import { anchorSearchBackdrop } from './anchor-search-backdrop';
import type { SearchDrawerProps } from './search-drawer.props';
import { searchDrawerClasses, SearchDrawerStyles } from './search-drawer.styles';
import { SearchAutocomplete } from '../search-autocomplete';

export function SearchDrawer({
  onAutocompleteSelect,
  onClose,
  open,
  placeholder,
}: SearchDrawerProps): ReactElement {
  const inputRef = useRef<HTMLInputElement>(null);
  const hasTouchPointer = useMediaQuery('(hover: none) and (pointer: coarse)');
  const usesTouchSafari = hasTouchPointer
    && globalThis.CSS?.supports('-webkit-touch-callout', 'none') === true;

  // Adding a body scroll lock would move sticky content in an already locked viewport.
  const hasDocumentScrollLock = open && usesTouchSafari
    && window.getComputedStyle(document.documentElement).overflowY === 'hidden';

  const handleSearchKeyDown = useCallback((
    event: KeyboardEvent<HTMLDivElement>,
  ): void => {
    if (event.key === 'Escape') {
      onClose();
    }
  }, [onClose]);

  const handleEntered = useCallback((): void => {
    inputRef.current?.focus(usesTouchSafari ? { preventScroll: true } : undefined);
  }, [usesTouchSafari]);

  const handleSearchTouchEnd = useCallback((event: TouchEvent<HTMLDivElement>): void => {
    const input = inputRef.current;
    const viewport = window.visualViewport;

    if (
      !hasDocumentScrollLock || !input || !viewport || !event.cancelable
      || event.target !== input
      || document.documentElement.clientHeight - viewport.height > 100
    ) {
      return;
    }

    event.preventDefault();
    input.focus({ preventScroll: true });
  }, [hasDocumentScrollLock]);

  return (
    <SearchDrawerStyles
      anchor="top"
      className={searchDrawerClasses.root}
      data-lenis-prevent
      disableAutoFocus={hasDocumentScrollLock}
      disableScrollLock={hasDocumentScrollLock}
      onClose={onClose}
      open={open}
      PaperProps={{
        'aria-label': 'Search generated files and directories',
        'role': 'dialog',
      }}
      ref={anchorSearchBackdrop}
      SlideProps={{ onEntered: handleEntered }}
    >
      <Box
        className={searchDrawerClasses.search}
        onKeyDownCapture={handleSearchKeyDown}
        onTouchEndCapture={handleSearchTouchEnd}
      >
        <SearchAutocomplete
          autoFocus={!usesTouchSafari}
          inputRef={inputRef}
          onAutocompleteSelect={onAutocompleteSelect}
          placeholder={placeholder}
        />
      </Box>
    </SearchDrawerStyles>
  );
}

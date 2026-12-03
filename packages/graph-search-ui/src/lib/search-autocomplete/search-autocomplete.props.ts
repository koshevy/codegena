import type { Ref } from 'react';

import type { SearchAutocompleteItem } from '../search-suggestions';

export interface SearchAutocompleteProps {
  autoFocus?: boolean;
  inputRef?: Ref<HTMLInputElement>;
  onAutocompleteSelect: (selectedItem: SearchAutocompleteItem) => void;
  placeholder?: string;
}

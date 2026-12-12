import type { SearchAutocompleteItem } from '../search-suggestions';

export interface GraphSearchProps {
  compact?: boolean;
  onAutocompleteSelect: (selectedItem: SearchAutocompleteItem) => void;
}

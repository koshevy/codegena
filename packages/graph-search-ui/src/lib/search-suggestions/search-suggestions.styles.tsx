import Paper from '@mui/material/Paper';
import { alpha, styled } from '@mui/material/styles';

import { searchSuggestionsItemInset } from './search-suggestions-item.styles';

export const searchSuggestionsClasses = {
  notice: 'SearchSuggestions__notice',
};

// language=postcss
export const SearchSuggestionsPaper = styled(Paper)(({ theme }) => `
  & {
    background: radial-gradient(
      circle,
      ${alpha(theme.palette.background.paper, 0.8)} 63%,
      ${alpha(theme.palette.background.paper, 0.96)} 90%
    );
    border: 1px solid ${theme.palette.divider};
    border-radius: ${theme.shape.borderRadius * 2}px;
    box-shadow: ${theme.shadows[12]};
    margin-top: ${theme.spacing(1.5)};
    overflow: hidden;
  }

  & .MuiAutocomplete-listbox {
    max-height: calc(100dvh - 6.5rem);
    overflow-y: auto;
    padding: ${theme.spacing(0.5, 0)};
  }

  & .${searchSuggestionsClasses.notice} {
    border-bottom: 1px solid ${theme.palette.divider};
    color: ${theme.palette.text.secondary};
    display: block;
    padding: ${theme.spacing(1, 1.5)};
  }

  & .MuiAutocomplete-groupLabel {
    background: ${alpha(theme.palette.background.paper, 0.6)};
    color: ${theme.palette.text.secondary};
    font-size: ${theme.typography.overline.fontSize};
    font-weight: ${theme.typography.fontWeightMedium};
    letter-spacing: 0.08em;
    line-height: 2.25rem;
    padding-inline: ${searchSuggestionsItemInset};
    text-transform: uppercase;
  }

  & .MuiAutocomplete-listbox .MuiAutocomplete-option {
    border-radius: 0;
    cursor: pointer;
    padding: 0;
  }

  & .MuiAutocomplete-listbox .MuiAutocomplete-option.Mui-focused,
  & .MuiAutocomplete-listbox .MuiAutocomplete-option[aria-selected='true'],
  & .MuiAutocomplete-listbox .MuiAutocomplete-option:hover:not([aria-disabled='true']),
  & .MuiAutocomplete-listbox .MuiAutocomplete-option:active:not([aria-disabled='true']) {
    background: ${alpha(theme.palette.primary.main, 0.12)};
  }

  & .MuiAutocomplete-option[aria-disabled='true'] {
    cursor: default;
  }
`);

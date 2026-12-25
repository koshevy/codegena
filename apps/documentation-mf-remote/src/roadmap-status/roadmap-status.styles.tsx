import Chip, { chipClasses, type ChipProps } from '@mui/material/Chip';
import { styled } from '@mui/material/styles';

// language=postcss
export const RoadmapStatusStyles = styled(Chip)<ChipProps<'span'>>`
  &.${chipClasses.root} {
    border-radius: 0.25rem;
    flex-shrink: 0;
    font-size: 0.625rem;
    height: 1rem;
    line-height: 1rem;
    padding: 0;
    vertical-align: middle;
  }

  & .${chipClasses.label} {
    padding-inline: 0.3125rem;
  }
`;

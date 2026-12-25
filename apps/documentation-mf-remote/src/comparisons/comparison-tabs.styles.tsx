import { DocsTabs } from '@codegena/ui-unified/docs';
import { styled } from '@mui/material/styles';

// language=postcss
export const ComparisonTabsStyles = styled(DocsTabs)`
  @media (scripting: none) {
    & > .MuiTabs-root {
      display: none;
    }

    & > [role="tabpanel"][hidden] {
      display: block;
    }
  }
`;

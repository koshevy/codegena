import { fontFamilies } from '@codegena/ui-theme';
import Box from '@mui/material/Box';
import { styled } from '@mui/material/styles';

// language=postcss
export const ActionsStyles = styled(Box)`
  & {
    align-items: center;
    display: flex;
    flex-wrap: wrap;
    gap: 1.8rem;
    justify-content: center;
    margin-top: 2.6rem;
  }

  & > .MuiButton-root.MuiButton-sizeLarge:is(.MuiButton-contained, .MuiButton-outlined) {
    font-family: ${fontFamilies.roboto};
    font-weight: 400;
  }

  /* Keep the second action in place when its label becomes "See more". */
  & > .MuiButton-outlined {
    min-inline-size: 12.25rem;
  }

  @media (max-height: 800px) {
    & {
      margin-top: 1.5rem;
    }
  }

  @media (max-width: 520px) {
    & {
      --hero-action-gap: 0.75rem;

      align-items: stretch;
      display: grid;
      gap: var(--hero-action-gap);
      grid-template-columns: repeat(2, minmax(0, 1fr));
      margin-inline: calc(var(--hero-action-gap) - var(--hero-inline-padding));
      margin-top: 1.5rem;
    }

    & > .MuiButton-root.MuiButton-sizeLarge {
      column-gap: 0.45rem;
      font-size: clamp(0.625rem, 3.15vw, 0.78rem);
      min-inline-size: 0;
      padding-inline: 0.5rem;
      white-space: nowrap;
    }

    .MuiButton-endIcon {
      margin-inline: 0;
    }
  }

  @media (max-width: 520px) and (max-height: 700px) {
    & {
      margin-top: 1rem;
    }
  }
`;

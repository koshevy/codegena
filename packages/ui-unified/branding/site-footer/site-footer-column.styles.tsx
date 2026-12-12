import { styled } from '@mui/material/styles';

export const footerColumnClasses = {
  heading: 'SiteFooterColumn__heading',
} as const;

// language=postcss
export const SiteFooterColumnStyles = styled('section')(({ theme }) => `
  .${footerColumnClasses.heading} {
    color: ${theme.palette.text.primary};
    font-size: 0.875rem;
    font-weight: ${theme.typography.fontWeightBold};
    letter-spacing: normal;
    margin: 0 0 0.875rem;
  }

  & > ul {
    display: grid;
    gap: 0.5rem;
    list-style: none;
    margin: 0;
    padding: 0;
  }
`);

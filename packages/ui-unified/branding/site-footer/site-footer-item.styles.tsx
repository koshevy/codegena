import { styled } from '@mui/material/styles';

// language=postcss
export const SiteFooterItemStyles = styled('li')(({ theme }) => `
  & {
    color: ${theme.palette.text.secondary};
  }

  & > a {
    color: ${theme.palette.text.primary};
    text-decoration: none;
  }

  & > a:hover,
  & > a:focus-visible {
    color: ${theme.palette.info.dark};
    text-decoration: underline;
  }
`);

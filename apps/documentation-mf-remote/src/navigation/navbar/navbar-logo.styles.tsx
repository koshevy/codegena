import { styled } from '@mui/material/styles';

/**
 * The major version next to the wordmark.
 */
// language=postcss
export const NavbarLogoVersion = styled('span')`
  & {
    align-self: flex-start;
    color: ${({ theme }) => theme.palette.text.secondary};
    font-size: 1rem;
    font-weight: 600;
    line-height: 1;
    margin-left: 0.25rem;
  }
`;

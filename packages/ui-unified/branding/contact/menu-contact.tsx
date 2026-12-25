import LinkedInIcon from '@mui/icons-material/LinkedIn';
import XIcon from '@mui/icons-material/X';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import type { ReactElement, Ref } from 'react';

import {
  menuContactClasses,
  MenuContactStyles,
} from './menu-contact.styles';
import { GitHubInvertocatIcon } from '../../icons/github-invertocat-icon';
import { linkedInHref, repositoryHref, xHref } from '../site-footer';

interface MenuContactProps {
  className?: string;
  emailRef?: Ref<HTMLAnchorElement>;
  isSocialOnly?: boolean;
  lastLinkRef?: Ref<HTMLAnchorElement>;
}

/**
 * Contact details shown in the navigation overlay.
 */
export function MenuContact({
  className,
  emailRef,
  isSocialOnly = false,
  lastLinkRef,
}: MenuContactProps): ReactElement {
  const renderedSocialLinks = (
    <Box
      aria-label="Social links"
      className={menuContactClasses.social}
      component="nav"
    >
      <IconButton
        aria-label="X"
        component="a"
        href={xHref}
      >
        <XIcon aria-hidden />
      </IconButton>
      <IconButton
        aria-label="GitHub"
        component="a"
        href={repositoryHref}
      >
        <GitHubInvertocatIcon />
      </IconButton>
      <IconButton
        aria-label="LinkedIn"
        component="a"
        href={linkedInHref}
        ref={isSocialOnly ? lastLinkRef : undefined}
      >
        <LinkedInIcon aria-hidden />
      </IconButton>
    </Box>
  );

  const renderedContactDetails = !isSocialOnly && (
    <>
      <Typography component="span">Alexander Koshevoy · 2018–2026</Typography>
      <Link
        href="mailto:koshevy@gmail.com"
        ref={emailRef ?? lastLinkRef}
      >
        koshevy@gmail.com
      </Link>
    </>
  );

  return (
    <MenuContactStyles className={className}>
      {renderedSocialLinks}
      {renderedContactDetails}
    </MenuContactStyles>
  );
}

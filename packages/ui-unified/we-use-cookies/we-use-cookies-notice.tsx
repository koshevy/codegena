import Link from '@mui/material/Link';
import NoSsr from '@mui/material/NoSsr';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import {
  type ReactElement,
  useCallback,
  useId,
} from 'react';

import type { WeUseCookiesNoticeProps } from './we-use-cookies-notice.props';
import { cookieNoticeClasses, WeUseCookiesStyles } from './we-use-cookies.styles';
import { GradientButton } from '../buttons';

export function WeUseCookiesNotice({
  consent,
  onChoice,
  privacyPolicyHref,
  repoLink,
  rickNRollLink = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
}: WeUseCookiesNoticeProps): ReactElement {
  const titleId = useId();
  const canSlide = !useMediaQuery('(hover: none) and (pointer: coarse)');

  const handleAcceptAll = useCallback(() => {
    onChoice('acceptAll');
  }, [
    onChoice,
  ]);

  const handleDisableAnalytics = useCallback(() => {
    onChoice('disableAnalytics');
  }, [
    onChoice,
  ]);

  const renderedNotice = (
    <WeUseCookiesStyles
      anchor="bottom"
      open={consent === null}
      PaperProps={{ 'aria-labelledby': titleId, 'role': 'region' }}
      SlideProps={{
        enter: canSlide,
        exit: canSlide,
        mountOnEnter: true,
        unmountOnExit: true,
      }}
      variant="persistent"
    >
      <Typography
        component="h2"
        id={titleId}
        variant="h6"
      >
        Cookies and privacy
      </Typography>
      <Typography variant="body2">
        We use cookies, local storage, and your browser’s database to remember your theme
        and Playground settings. With your permission, we may use Google Analytics
        and telemetry to understand how the site is used.
      </Typography>
      <Typography variant="body2">
        Read our <Link href={privacyPolicyHref}>Privacy policy</Link> or review the source
        in our public{' '}
        <Link
          href={repoLink}
          rel="noopener noreferrer"
          target="_blank"
        >
          repository
        </Link>
        .
      </Typography>
      <div
        className={cookieNoticeClasses.actions}
      >
        <GradientButton
          onClick={handleAcceptAll}
          size="small"
          variant="contained"
        >
          Accept all
        </GradientButton>
        <GradientButton
          onClick={handleDisableAnalytics}
          size="small"
          variant="contained"
        >
          Disable analytics
        </GradientButton>
        <GradientButton
          aria-description="Leave this site without saving a choice."
          href={rickNRollLink}
          size="small"
          variant="outlined"
        >
          I don&apos;t trust at all
        </GradientButton>
      </div>
    </WeUseCookiesStyles>
  );

  return <NoSsr defer>{renderedNotice}</NoSsr>;
}

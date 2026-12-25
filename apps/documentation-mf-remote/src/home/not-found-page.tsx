import { GradientButton } from '@codegena/ui-unified/buttons';
import Link from '@docusaurus/core/lib/client/exports/Link';
import { PageMetadata } from '@docusaurus/theme-common';
import { type ReactElement, useId } from 'react';

import { NotFoundPageStyles } from './not-found-page.styles';

// Stepped digits and an offset outline echo the Codegena wordmark.
const digits = [
  'M8 0H12V10H14V13H12V17H9V13H0V8H2V6H4V4H6V2H8Z',
  'M9 4H8V6H6V8H4V10H9Z',
  'M19 0H29V2H31V15H29V17H19V15H17V2H19Z M21 3H27V14H21Z',
  'M42 0H46V10H48V13H46V17H43V13H34V8H36V6H38V4H40V2H42Z',
  'M43 4H42V6H40V8H38V10H43Z',
].join(' ');

export function NotFoundPage(): ReactElement {
  const gradientId = useId();
  const gradient = `url(#${gradientId})`;

  return (
    <NotFoundPageStyles>
      <PageMetadata title="Page not found">
        <meta
          content="noindex"
          name="robots"
        />
      </PageMetadata>
      <svg
        aria-label="404"
        role="img"
        viewBox="0 0 49.5 18.5"
      >
        <linearGradient id={gradientId}>
          <stop offset="0%" />
          <stop offset="50%" />
          <stop offset="100%" />
        </linearGradient>
        <path
          d={digits}
          fill="none"
          stroke={gradient}
          strokeOpacity="0.5"
          strokeWidth="0.25"
          transform="translate(0.9 1)"
        />
        <path
          d={digits}
          fill={gradient}
          fillRule="evenodd"
        />
      </svg>
      <header>
        <h1>Page not found</h1>
        <p>This page may have moved, or the link may be out of date.</p>
      </header>
      <GradientButton
        component={Link}
        size="large"
        to="/"
        variant="contained"
      >
        Back to Docs
      </GradientButton>
    </NotFoundPageStyles>
  );
}

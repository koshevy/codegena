import { setPreloadingStateOff } from '@codegena/ui-theme';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { RefreshCw } from 'lucide-react';
import { type ReactElement, useId, useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';

import { RouteErrorStyles } from './route-error.styles';
import { HostLink } from '../navigation';

function reloadPage(): void {
  window.location.reload();
}

export function RouteError(): ReactElement {
  const headingId = useId();
  const { pathname, search } = useLocation();
  const isPlayground = pathname.startsWith('/playground/');
  const title = isPlayground ? 'Couldn’t open Playground' : 'Couldn’t open this page';

  useLayoutEffect(setPreloadingStateOff, []);

  return (
    <RouteErrorStyles
      aria-labelledby={headingId}
      data-playground-error={isPlayground || undefined}
    >
      <div>
        <Typography
          component="h1"
          id={headingId}
          variant="h4"
        >
          {title}
        </Typography>
        <Typography color="text.secondary">
          The page couldn’t load. Reload to try again, or return to the landing page.
        </Typography>
        <Stack
          className="RouteError__actions"
          direction="row"
          gap={1}
        >
          <Button
            onClick={reloadPage}
            startIcon={(
              <RefreshCw
                aria-hidden
                size={16}
              />
            )}
            variant="contained"
          >
            Reload page
          </Button>
          <Button
            component={HostLink}
            href={`/${search}`}
            variant="outlined"
          >
            Return to landing
          </Button>
        </Stack>
      </div>
    </RouteErrorStyles>
  );
}

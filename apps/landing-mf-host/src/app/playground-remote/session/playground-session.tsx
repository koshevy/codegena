import { CodegenaWordmark } from '@codegena/ui-unified/branding';
import useMediaQuery from '@mui/material/useMediaQuery';
import { type ReactElement, Suspense, useRef } from 'react';
import { useLoaderData, useParams } from 'react-router-dom';

import type { PlaygroundRouteData } from './playground-route-data';
import {
  PlaygroundDocumentStyles,
  PlaygroundSafariArtworkStyles,
  PlaygroundSessionStyles,
  playgroundViewportClass,
} from './playground-session.styles';
import { usePlaygroundKeyboard } from './use-playground-keyboard';
import { usePlaygroundNavigation } from './use-playground-navigation';
import { useSafariPlaygroundScroll } from './use-safari-playground-scroll';
import { useAppearance } from '../../appearance';
import { LazyEmbeddedMenu, useMenuSwipe } from '../../menu';
import { getPlaygroundLabel } from '../../playground-examples';
import { SafariPlaygroundSurface } from '../../playground-safari-surface';
import { safariPlaygroundPortrait } from '../../safari-insets';
import { ExampleChoices } from '../examples';

export function PlaygroundSession(): ReactElement {
  const {
    mode,
    setMode,
  } = useAppearance();
  const { specUrl } = useParams();
  const artworkRef = useRef<HTMLDivElement>(null);

  const hideHeaderThemeOptionsButton = useMediaQuery('(max-width: 700px)');
  const isSafariPortrait = useMediaQuery(safariPlaygroundPortrait)
    && globalThis.CSS?.supports('-webkit-touch-callout', 'none') === true;

  const {
    specification,
    View,
  } = useLoaderData<PlaygroundRouteData>();

  const {
    handleCloseMenu,
    handleHomeLink,
    handleOpenMenu,
    handleReturn,
    handleSelectExample,
    homeHref,
    isMenuOpen,
  } = usePlaygroundNavigation();

  const surfaceRef = useMenuSwipe(
    isMenuOpen,
    handleOpenMenu,
    undefined,
    undefined,
    isSafariPortrait,
  );

  useSafariPlaygroundScroll(artworkRef, surfaceRef, specUrl);

  const handleEscape = isMenuOpen ? handleCloseMenu : handleReturn;
  const handleKeyDown = usePlaygroundKeyboard(handleEscape);

  const label = getPlaygroundLabel(specUrl);

  const renderedExamples = (
    <ExampleChoices
      onSelect={handleSelectExample}
      selectedSpecUrl={specUrl ?? ''}
    />
  );

  const renderedMenu = isMenuOpen && (
    <Suspense fallback={null}>
      <LazyEmbeddedMenu
        choices={renderedExamples}
        onClose={handleCloseMenu}
        onReturn={handleReturn}
        open={isMenuOpen}
      />
    </Suspense>
  );

  return (
    <PlaygroundDocumentStyles>
      <SafariPlaygroundSurface />
      <PlaygroundSafariArtworkStyles
        aria-hidden
        data-playground-status-artwork
        ref={artworkRef}
      >
        <CodegenaWordmark isAnimated={false} />
      </PlaygroundSafariArtworkStyles>
      <div className={playgroundViewportClass}>
        <PlaygroundSessionStyles
          aria-label={label}
          data-lenis-prevent
          data-playground-surface
          onKeyDown={handleKeyDown}
          ref={surfaceRef}
          role="dialog"
          tabIndex={-1}
        >
          <main aria-label="Specification playground">
            <View
              appearance={{ mode, onModeChange: setMode }}
              hideHeaderGithubIcon
              hideHeaderThemeOptionsButton={hideHeaderThemeOptionsButton}
              homeLink={{ href: homeHref, onClick: handleHomeLink }}
              onSandwichButtonClick={handleOpenMenu}
              specification={specification}
            />
          </main>
          {renderedMenu}
        </PlaygroundSessionStyles>
      </div>
    </PlaygroundDocumentStyles>
  );
}

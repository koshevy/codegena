import clsx from 'clsx';
import type { ComponentProps, ReactElement } from 'react';
import { type Group, Panel, type PanelSize, Separator } from 'react-resizable-panels';

import type { PlaygroundMobilePanel } from './playground-mobile-panel-switcher';
import {
  PlaygroundDesktopPanels,
  PlaygroundMobilePanels,
  playgroundPanelClasses,
  PlaygroundPanelSurface,
} from './playground-panels.styles';

interface PlaygroundPanelsProps {
  defaultLayout: ComponentProps<typeof Group>['defaultLayout'];
  details: ReactElement;
  detailsVisible: boolean;
  generated: ReactElement;
  groupRef: ComponentProps<typeof Group>['groupRef'];
  mobilePanel?: PlaygroundMobilePanel;
  onDetailsResize: (size: PanelSize) => void;
  onLayoutChanged: ComponentProps<typeof Group>['onLayoutChanged'];
  onSourceResize: (size: PanelSize) => void;
  source: ReactElement;
  sourceVisible: boolean;
}

export function PlaygroundPanels({
  defaultLayout,
  details,
  detailsVisible,
  generated,
  groupRef,
  mobilePanel,
  onDetailsResize,
  onLayoutChanged,
  onSourceResize,
  source,
  sourceVisible,
}: PlaygroundPanelsProps): ReactElement {
  const sourceClassName = clsx({
    [playgroundPanelClasses.source]: true,
    [playgroundPanelClasses.sourceHidden]: !sourceVisible,
  });

  const detailsClassName = clsx({
    [playgroundPanelClasses.details]: true,
    [playgroundPanelClasses.detailsHidden]: !detailsVisible,
  });

  const isNavigationHidden = mobilePanel !== undefined && mobilePanel !== 'navigate';

  const renderedGenerated = (
    <PlaygroundPanelSurface
      aria-hidden={isNavigationHidden || undefined}
      className={playgroundPanelClasses.generated}
      inert={isNavigationHidden || undefined}
    >
      {generated}
    </PlaygroundPanelSurface>
  );

  const renderedSource = (
    <PlaygroundPanelSurface className={sourceClassName}>
      {source}
    </PlaygroundPanelSurface>
  );

  const renderedDetails = (
    <PlaygroundPanelSurface className={detailsClassName}>
      {details}
    </PlaygroundPanelSurface>
  );

  const renderedMobileSource = mobilePanel === 'source' && renderedSource;
  const renderedMobileDetails = mobilePanel === 'details' && renderedDetails;

  if (mobilePanel) {
    return (
      <PlaygroundMobilePanels
        className={playgroundPanelClasses.mobileBody}
      >
        {renderedGenerated}
        {renderedMobileSource}
        {renderedMobileDetails}
      </PlaygroundMobilePanels>
    );
  }

  return (
    <PlaygroundDesktopPanels
      className={playgroundPanelClasses.body}
      defaultLayout={defaultLayout}
      groupRef={groupRef}
      onLayoutChanged={onLayoutChanged}
      orientation="horizontal"
    >
      <Panel
        collapsible
        id="source"
        minSize="10%"
        onResize={onSourceResize}
      >
        {renderedSource}
      </Panel>
      <Separator
        aria-label="Resize source and generated panels"
        className={playgroundPanelClasses.separator}
      />
      <Panel
        id="generated"
        minSize="10%"
      >
        {renderedGenerated}
      </Panel>
      <Separator
        aria-label="Resize generated and details panels"
        className={playgroundPanelClasses.separator}
      />
      <Panel
        collapsible
        id="details"
        minSize="10%"
        onResize={onDetailsResize}
      >
        {renderedDetails}
      </Panel>
    </PlaygroundDesktopPanels>
  );
}

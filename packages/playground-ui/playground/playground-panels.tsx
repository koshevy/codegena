import Box from '@mui/material/Box';
import type { ComponentProps, ReactElement } from 'react';
import { Group, Panel, type PanelSize, Separator } from 'react-resizable-panels';

import type { PlaygroundMobilePanel } from './playground-mobile-panel-switcher';
import { playgroundClasses } from './playground.styles';

interface PlaygroundPanelsProps {
  defaultLayout: ComponentProps<typeof Group>['defaultLayout'];
  details: ReactElement;
  generated: ReactElement;
  groupRef: ComponentProps<typeof Group>['groupRef'];
  mobilePanel?: PlaygroundMobilePanel;
  onDetailsResize: (size: PanelSize) => void;
  onLayoutChanged: ComponentProps<typeof Group>['onLayoutChanged'];
  onSourceResize: (size: PanelSize) => void;
  source: ReactElement;
}

export function PlaygroundPanels({
  defaultLayout,
  details,
  generated,
  groupRef,
  mobilePanel,
  onDetailsResize,
  onLayoutChanged,
  onSourceResize,
  source,
}: PlaygroundPanelsProps): ReactElement {
  const renderedMobileSource = mobilePanel === 'source' && source;
  const renderedMobileDetails = mobilePanel === 'details' && details;

  if (mobilePanel) {
    return (
      <Box className={playgroundClasses.mobileBody}>
        {generated}
        {renderedMobileSource}
        {renderedMobileDetails}
      </Box>
    );
  }

  return (
    <Group
      className={playgroundClasses.body}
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
        {source}
      </Panel>
      <Separator
        aria-label="Resize source and generated panels"
        className={playgroundClasses.separator}
      />
      <Panel
        id="generated"
        minSize="10%"
      >
        {generated}
      </Panel>
      <Separator
        aria-label="Resize generated and details panels"
        className={playgroundClasses.separator}
      />
      <Panel
        collapsible
        id="details"
        minSize="10%"
        onResize={onDetailsResize}
      >
        {details}
      </Panel>
    </Group>
  );
}

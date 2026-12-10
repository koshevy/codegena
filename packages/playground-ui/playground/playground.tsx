import { useGraphSearch } from '@codegena/graph-search-core/react';
import { usePlaygroundAppearance } from '@codegena/playground-ui/appearance';
import { usePlaygroundNavigation } from '@codegena/playground-ui/navigation';
import {
  defaultPlaygroundPersistenceKey,
  usePlaygroundPreferences,
} from '@codegena/playground-ui/preferences';
import { usePlaygroundGraphSearchSelection } from '@codegena/playground-ui/search';
import { ContextMenu } from '@codegena/ui-unified/menus';
import Box from '@mui/material/Box';
import useMediaQuery from '@mui/material/useMediaQuery';
import clsx from 'clsx';
import { type ReactElement, useCallback, useState } from 'react';

import { usePlaygroundContextMenu } from './context-menu';
import { PlaygroundGeneratedFileDetails } from './file-details';
import { PlaygroundGeneratedOutput } from './generated-output';
import type { PlaygroundMobilePanel } from './playground-mobile-panel-switcher';
import { PlaygroundPanels } from './playground-panels';
import { PlaygroundProviders } from './playground-providers';
import { PlaygroundTopbar } from './playground-topbar';
import type { PlaygroundProps } from './playground.props';
import { playgroundClasses, PlaygroundStyles } from './playground.styles';
import { PlaygroundSourceSchema } from './source-schema';
import { usePlaygroundDetailsDirectorySelection }
  from './use-playground-details-directory-selection';
import { usePlaygroundGeneratedOutputActions }
  from './use-playground-generated-output-actions';
import { usePlaygroundMobileNavigation } from './use-playground-mobile-navigation';
import { usePlaygroundPanelLayout } from './use-playground-panel-layout';

export function Playground({
  defaultGeneratedView = 'graph',
  defaultSourceOpen = true,
  defaultThemeMode = 'system',
  graph,
  hideHeaderGithubIcon = false,
  hideHeaderThemeOptionsButton = false,
  homeLink,
  notificationProvider: NotificationProvider,
  onSandwichButtonClick,
  persistenceKey = defaultPlaygroundPersistenceKey,
  sourceSchemaText,
}: PlaygroundProps): ReactElement {
  const hasSidePanels = !useMediaQuery('(max-width: 700px)');
  const [mobilePanel, setMobilePanel] = useState<PlaygroundMobilePanel>('navigate');
  const handleShowMobileDetails = useCallback((): void => setMobilePanel('details'), []);
  const activeMobilePanel = hasSidePanels ? undefined : mobilePanel;
  const graphSearch = useGraphSearch(graph, sourceSchemaText);

  const {
    handleLayoutChanged,
    initial,
    preferences,
    setDetailsScope,
    setGeneratedView,
    setSortMode,
    setThemeMode,
  } = usePlaygroundPreferences(
    persistenceKey,
    defaultSourceOpen,
    defaultGeneratedView,
    defaultThemeMode,
  );

  const {
    mode,
    onModeChange: handleModeChange,
    theme,
  } = usePlaygroundAppearance(preferences.themeMode, setThemeMode);

  const {
    detailsOpen,
    handleDetailsResize,
    handleSourceResize,
    hideSourcePanel,
    layoutRef,
    showBothPanels,
    showDetailsPanel,
    showSourcePanel,
    sourceOpen,
    toggleDetailsPanel,
    toggleSourcePanel,
  } = usePlaygroundPanelLayout(initial.preferences);

  const {
    explicitSelectedNodeIds,
    focusedFileId,
    focusedWarning,
    focusRevision,
    handleExternalReferenceClick,
    handleGeneratedSelectionChange,
    handleNavigateToSource,
    handleRevealNode,
    handleRevealWarning,
    handleSelectChange,
    handleSelectFileFromDetails,
    handleShowWarnings,
    highlightFocusedWarning,
    implicitSelectedNodeIds,
    navigationTarget,
    referenceSelection,
    selectedGeneratedLine,
    selectedNodeIds,
  } = usePlaygroundNavigation({
    graph,
    hasRestoredLayout: initial.restored,
    onLogVisited: graphSearch.onLogVisited,
    onNodeVisited: graphSearch.onNodeVisited,
    preferences,
    setDetailsScope,
    showBothPanels,
    showDetailsPanel: hasSidePanels ? showDetailsPanel : handleShowMobileDetails,
    showSourcePanel,
    sourceOpen,
  });

  const handleGraphSearchSelect = usePlaygroundGraphSearchSelection({
    graph,
    onNavigateToSource: handleNavigateToSource,
    onRevealWarning: handleRevealWarning,
    onSelectChange: handleSelectChange,
    setDetailsScope,
    showBothPanels,
  });

  const {
    handleMobileSearch,
    handleMobileSource,
  } = usePlaygroundMobileNavigation(
    handleGraphSearchSelect,
    handleNavigateToSource,
    setMobilePanel,
  );

  const {
    expansion,
    handleGeneratedWarningClick,
    handleSelectRelatedFiles,
    revealDeclarationFromGlyph,
    revealDetails,
    revealInSpecification,
  } = usePlaygroundGeneratedOutputActions({
    graph,
    onNavigateToSource: handleNavigateToSource,
    onSelectChange: handleSelectChange,
    onSelectFileFromDetails: handleSelectFileFromDetails,
    onShowWarnings: handleShowWarnings,
    setDetailsScope,
    showBothPanels,
    showDetailsPanel,
  });

  const handleSelectDirectory = usePlaygroundDetailsDirectorySelection(
    graph,
    handleSelectChange,
    setDetailsScope,
  );

  const contextMenu = usePlaygroundContextMenu({
    detailsOpen,
    generatedView: preferences.generatedView,
    hasSidePanels,
    onToggleDetails: toggleDetailsPanel,
    onGeneratedViewChange: setGeneratedView,
    onToggleSource: toggleSourcePanel,
    sourceOpen,
  });

  const isNavigateHidden = !hasSidePanels && mobilePanel !== 'navigate';
  const isSourceVisible = hasSidePanels ? sourceOpen : mobilePanel === 'source';
  const isDetailsVisible = hasSidePanels ? detailsOpen : mobilePanel === 'details';

  const sourceClassName = clsx({
    [playgroundClasses.source]: true,
    [playgroundClasses.sourceHidden]: !isSourceVisible,
  });
  const detailsClassName = clsx({
    [playgroundClasses.details]: true,
    [playgroundClasses.detailsHidden]: !isDetailsVisible,
  });

  const renderedLeft = (
    <Box className={sourceClassName}>
      <PlaygroundSourceSchema
        graph={graph}
        navigationTarget={navigationTarget}
        onHide={hasSidePanels ? hideSourcePanel : undefined}
        onRevealNode={handleRevealNode}
        onRevealWarning={handleRevealWarning}
        sourceSchemaText={sourceSchemaText}
        visible={isSourceVisible}
      />
    </Box>
  );

  const renderedCenter = (
    <Box
      aria-hidden={isNavigateHidden || undefined}
      className={playgroundClasses.generated}
      inert={isNavigateHidden || undefined}
    >
      <PlaygroundGeneratedOutput
        detailsOpen={detailsOpen}
        expansion={expansion}
        generatedView={preferences.generatedView}
        graph={graph}
        hasSidePanels={hasSidePanels}
        implicitSelectedNodeIds={implicitSelectedNodeIds}
        onGeneratedViewChange={setGeneratedView}
        onDeclarationGlyphClick={revealDeclarationFromGlyph}
        onSelectChange={handleGeneratedSelectionChange}
        onShowSource={showSourcePanel}
        onShowInDetails={revealDetails}
        onRevealInSpecification={revealInSpecification}
        onToggleDetails={toggleDetailsPanel}
        onWarningClick={handleGeneratedWarningClick}
        referenceSelection={referenceSelection}
        selectedNodeIds={explicitSelectedNodeIds}
        detailsScope={preferences.detailsScope}
        onSortModeChange={setSortMode}
        sortMode={preferences.sortMode}
        sourceOpen={sourceOpen}
      />
    </Box>
  );

  const renderedRight = (
    <Box className={detailsClassName}>
      <PlaygroundGeneratedFileDetails
        explicitSelectedNodeIds={explicitSelectedNodeIds}
        focusRevision={focusRevision}
        detailsOpen={isDetailsVisible}
        focusedWarning={focusedWarning}
        focusedFileId={focusedFileId}
        highlightFocusedWarning={highlightFocusedWarning}
        graph={graph}
        onExternalReferenceClick={handleExternalReferenceClick}
        onNavigateToSource={hasSidePanels ? handleNavigateToSource : handleMobileSource}
        onSelectDirectory={handleSelectDirectory}
        onSelectFile={handleSelectFileFromDetails}
        onSelectRelatedFiles={handleSelectRelatedFiles}
        onHide={hasSidePanels ? toggleDetailsPanel : undefined}
        onScopeChange={setDetailsScope}
        referenceSelection={referenceSelection}
        scope={preferences.detailsScope}
        selectedGeneratedLine={selectedGeneratedLine}
        selectedNodeIds={selectedNodeIds}
        sourceSchemaText={sourceSchemaText}
      />
    </Box>
  );

  return (
    <PlaygroundProviders
      disableTooltips={!hasSidePanels}
      notificationProvider={NotificationProvider}
      searchGetVersion={graphSearch.getVersion}
      searchSource={graphSearch.source}
      searchSubscribe={graphSearch.subscribe}
      theme={theme}
    >
      <PlaygroundStyles
        className={playgroundClasses.root}
        onContextMenu={contextMenu.handleContextMenu}
      >
        <PlaygroundTopbar
          colorMode={mode}
          hideHeaderGithubIcon={hideHeaderGithubIcon}
          hideHeaderThemeOptionsButton={hideHeaderThemeOptionsButton}
          homeLink={homeLink}
          mobilePanel={activeMobilePanel}
          onChangeColorMode={handleModeChange}
          onMobilePanelChange={setMobilePanel}
          onSandwichButtonClick={onSandwichButtonClick}
          onSearchSelect={hasSidePanels ? handleGraphSearchSelect : handleMobileSearch}
        />
        <PlaygroundPanels
          defaultLayout={preferences.layout}
          details={renderedRight}
          generated={renderedCenter}
          groupRef={layoutRef}
          mobilePanel={activeMobilePanel}
          onDetailsResize={handleDetailsResize}
          onLayoutChanged={handleLayoutChanged}
          onSourceResize={handleSourceResize}
          source={renderedLeft}
        />
        <ContextMenu
          ariaLabel="Playground actions"
          items={contextMenu.items}
          onClose={contextMenu.handleClose}
          position={contextMenu.position}
        />
      </PlaygroundStyles>
    </PlaygroundProviders>
  );
}

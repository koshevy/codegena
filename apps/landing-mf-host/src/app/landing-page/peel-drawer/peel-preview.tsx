import { FileDetailsHeader } from '@codegena/ui-unified/files';
import clsx from 'clsx';
import { motion } from 'motion/react';
import type { ReactElement } from 'react';
import { createPortal } from 'react-dom';

import { PeelDrawer } from './peel-drawer';
import type { PeelPreviewProps } from './peel-preview.props';
import { peelPreviewClasses, PeelPreviewStyles } from './peel-preview.styles';
import { usePeelDrawer } from './use-peel-drawer';
import { usePeelPreviewGestures } from './use-peel-preview-gestures';

export function PeelPreview({
  actions,
  children,
  classes,
  className,
  codeLineCount,
  dialogLabel,
  icon,
  isNarrow,
  name,
  scrollportSelector,
  toggleLabel,
  viewportComponent: Viewport = 'div',
  viewportRef,
}: PeelPreviewProps): ReactElement {
  const {
    handleClose,
    handleDrawerContentRef,
    handleDrawerExited,
    handleOpen,
    isExpanded,
    isOpen,
    portalHost,
    position,
    previewAnchorRef,
    previewRef,
  } = usePeelDrawer();

  const {
    handleMouseDown,
    handlePointerDown,
    handleTap,
    handleTouchEnd,
    handleTouchStart,
  } = usePeelPreviewGestures(handleOpen);

  const canOpenPreview = isNarrow && !isExpanded;
  const canExpandCode = canOpenPreview && codeLineCount !== undefined;
  const handleHeaderSelect = isExpanded ? handleClose : handleOpen;
  const actionLabel = isNarrow
    ? `${isExpanded ? 'Collapse' : 'Expand'} ${toggleLabel}`
    : undefined;
  const fitHeight = codeLineCount !== undefined && position?.lineHeight
    ? position.headerHeight + position.lineHeight * codeLineCount
    : undefined;

  const ownerState = { scrollportSelector };
  const sharedClassName = clsx(className, { [peelPreviewClasses.mobile]: isNarrow });
  const renderedBody = typeof children === 'function'
    ? children(canOpenPreview)
    : children;

  const renderedActions = actions && (
    <div className={peelPreviewClasses.actions}>
      {actions}
    </div>
  );

  const renderedDrawer = isNarrow && (
    <PeelDrawer
      ariaLabel={dialogLabel}
      contentRef={handleDrawerContentRef}
      documentTop={position?.documentTop}
      fitHeight={fitHeight}
      onClose={handleClose}
      onExited={handleDrawerExited}
      open={isOpen}
      previewAnchorRef={previewAnchorRef}
    />
  );

  const renderedPortal = createPortal(
    <PeelPreviewStyles
      className={clsx(sharedClassName, peelPreviewClasses.surface)}
      data-drawer={isExpanded ? 'true' : undefined}
      ownerState={ownerState}
    >
      <motion.div
        className={clsx(peelPreviewClasses.window, classes.window)}
        data-peel-surface={isNarrow || undefined}
        layout={!isNarrow}
      >
        <div
          className={clsx(peelPreviewClasses.header, classes.header)}
          onPointerDownCapture={canOpenPreview ? handlePointerDown : undefined}
          onTouchEnd={canExpandCode ? handleTouchEnd : undefined}
          onTouchStart={canExpandCode ? handleTouchStart : undefined}
        >
          <FileDetailsHeader
            actions={renderedActions}
            ariaExpanded={isNarrow ? isExpanded : undefined}
            ariaLabel={actionLabel}
            icon={icon}
            name={name}
            onSelect={isNarrow ? handleHeaderSelect : undefined}
          />
        </div>
        <Viewport
          className={classes.viewport}
          data-peel-preview={canOpenPreview || undefined}
          onClickCapture={canOpenPreview ? handleTap : undefined}
          onFocusCapture={canExpandCode ? handleOpen : undefined}
          onMouseDownCapture={canOpenPreview ? handleMouseDown : undefined}
          onPointerDownCapture={canOpenPreview ? handlePointerDown : undefined}
          ref={viewportRef}
        >
          {renderedBody}
        </Viewport>
      </motion.div>
    </PeelPreviewStyles>,
    portalHost,
  );

  const renderedPreviewAnchor = isNarrow && (
    <span
      aria-hidden
      className={peelPreviewClasses.anchor}
      data-peel-preview-anchor
      ref={previewAnchorRef}
    />
  );

  return (
    <>
      <PeelPreviewStyles
        className={clsx(sharedClassName, peelPreviewClasses.host)}
        ownerState={ownerState}
        ref={previewRef}
      >
        {renderedPreviewAnchor}
      </PeelPreviewStyles>
      {renderedDrawer}
      {renderedPortal}
    </>
  );
}

import clsx from 'clsx';
import { type ReactElement, useCallback, useMemo } from 'react';

import { CodeSlide } from './code-slide';
import type { IllustrationSlide } from './illustration-slide';
import type { SlideWindowProps } from './slide-window.props';
import { slideWindowClasses, SlideWindowStyles } from './slide-window.styles';

/**
 * Supplies the active slide and carousel controls to the shared preview.
 */
export function SlideWindow({
  bulletNoun,
  carouselRef,
  isNarrow,
  renderedControls,
  selectedIndex,
  slides,
  variant,
}: SlideWindowProps): ReactElement {
  const selectedSlide = slides[selectedIndex] ?? slides[0];
  const codeLineCount = useMemo(() => (
    isNarrow && selectedSlide.kind === 'code'
      ? selectedSlide.source.split('\n').length
      : undefined
  ), [isNarrow, selectedSlide]);

  const renderSlide = useCallback((
    slide: IllustrationSlide,
    index: number,
  ): ReactElement => {
    const isSelected = selectedIndex === index;
    const isCode = slide.kind === 'code';
    const renderedCode = isCode && (
      <CodeSlide
        highlightActiveLine={!isNarrow}
        slide={slide}
      />
    );
    const renderedContent = isCode ? renderedCode : slide.renderedContent;

    return (
      <div
        aria-describedby={`landing-playground-${variant}-description-${index + 1}`}
        aria-hidden={!isSelected}
        aria-label={`Example ${index + 1}/${slides.length}: ${slide.fileName}`}
        className={slideWindowClasses.slide}
        data-kind={slide.kind}
        data-lenis-prevent={isCode || undefined}
        inert={!isSelected}
        key={slide.fileName}
        role="group"
      >
        {renderedContent}
      </div>
    );
  }, [
    isNarrow,
    selectedIndex,
    slides.length,
    variant,
  ]);

  const renderedSlides = slides.map((slide, index) => renderSlide(slide, index));
  const className = clsx({
    [slideWindowClasses.code]: variant === 'code',
    [slideWindowClasses.foldering]: variant === 'foldering',
    [slideWindowClasses.mac]: navigator.platform.startsWith('Mac'),
  });

  return (
    <SlideWindowStyles
      actions={renderedControls}
      classes={slideWindowClasses}
      className={className}
      codeLineCount={codeLineCount}
      dialogLabel={`${bulletNoun}: ${selectedSlide.fileName}`}
      icon={selectedSlide.icon}
      isNarrow={isNarrow}
      name={selectedSlide.fileName}
      scrollportSelector={'pre[role="region"], .GeneratedFilesList__root'}
      toggleLabel={`${bulletNoun} ${selectedSlide.fileName}`}
      viewportRef={carouselRef}
    >
      <div className={slideWindowClasses.track}>
        {renderedSlides}
      </div>
    </SlideWindowStyles>
  );
}

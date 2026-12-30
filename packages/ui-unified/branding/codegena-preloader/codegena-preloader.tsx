import { useTheme } from '@mui/material/styles';
import { type ReactElement, useId } from 'react';

import type { CodegenaPreloaderProps } from './codegena-preloader.props';
import {
  codegenaPreloaderClasses,
  CodegenaPreloaderStyles,
} from './codegena-preloader.styles';
import {
  preloaderFrames,
  preloaderOutlineOffset,
  preloaderViewBox,
} from './preloader-frames';

const defaultIntervalMs = 400;

/**
 * Decorative loading artwork. The surrounding status supplies the accessible label.
 */
export function CodegenaPreloader({
  fillColor,
  intervalMs = defaultIntervalMs,
  outlineColor = 'currentColor',
  size = 'md',
}: CodegenaPreloaderProps): ReactElement {
  const gradientId = useId();
  const { palette } = useTheme();

  const requestedDuration = intervalMs * preloaderFrames.length;
  const hasValidInterval = Number.isFinite(requestedDuration) && intervalMs > 0;
  const frameInterval = hasValidInterval ? intervalMs : defaultIntervalMs;
  const cycleDuration = frameInterval * preloaderFrames.length;

  const artworkFill = fillColor ?? `url(#${gradientId})`;

  const renderedGradient = fillColor === undefined && (
    <defs>
      <linearGradient
        id={gradientId}
        x1="0%"
        x2="100%"
        y1="0%"
        y2="100%"
      >
        <stop
          offset="0%"
          stopColor={palette.info.main}
        />
        <stop
          offset="50%"
          stopColor={palette.primary.main}
        />
        <stop
          offset="100%"
          stopColor={palette.secondary.main}
        />
      </linearGradient>
    </defs>
  );

  return (
    <CodegenaPreloaderStyles
      aria-hidden
      cycleDuration={cycleDuration}
      preloaderSize={size}
      shapeRendering="crispEdges"
      viewBox={preloaderViewBox}
    >
      {renderedGradient}
      {preloaderFrames.map((frame) => (
        <g
          aria-label={frame.letter}
          className={codegenaPreloaderClasses.frame}
          key={frame.index}
          style={{ animationDelay: `${frame.index * frameInterval}ms` }}
        >
          <path
            className={codegenaPreloaderClasses.outline}
            d={frame.outline}
            stroke={outlineColor}
            transform={preloaderOutlineOffset}
          />
          <path
            d={frame.fill}
            fill={artworkFill}
          />
        </g>
      ))}
    </CodegenaPreloaderStyles>
  );
}

import Skeleton from '@mui/material/Skeleton';
import type { ReactElement } from 'react';

import {
  EditorSkeletonStyles,
} from './editor-skeleton.styles';

const lines = [
  { line: 1, width: '42%' },
  { line: 2, width: '78%' },
  { line: 3, width: '55%' },
  { line: 4, width: '86%' },
  { line: 5, width: '64%' },
  { line: 6, width: '73%' },
  { line: 7, width: '38%' },
  { line: 8, width: '81%' },
  { line: 9, width: '57%' },
  { line: 10, width: '69%' },
  { line: 11, width: '46%' },
  { line: 12, width: '75%' },
] as const;

interface EditorSkeletonProps {
  label: string;
}

export function EditorSkeleton({ label }: EditorSkeletonProps): ReactElement {
  return (
    <EditorSkeletonStyles
      aria-label={label}
      role="status"
    >
      {lines.map(({ line, width }) => (
        <div
          aria-hidden
          className="EditorSkeleton__line"
          key={line}
        >
          <span className="EditorSkeleton__lineNumber">
            {line}
          </span>
          <Skeleton
            animation="wave"
            variant="rounded"
            width={width}
          />
        </div>
      ))}
    </EditorSkeletonStyles>
  );
}

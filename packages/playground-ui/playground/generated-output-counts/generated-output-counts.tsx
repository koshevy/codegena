import { CountBadge } from '@codegena/ui-unified/counts';
import Stack from '@mui/material/Stack';
import { Files, Folders } from 'lucide-react';
import type { ReactElement } from 'react';

interface GeneratedOutputCountsProps {
  directoryCount?: number;
  fileCount?: number;
  labelSuffix?: string;
}

export function GeneratedOutputCounts({
  directoryCount,
  fileCount,
  labelSuffix = 'in this specification',
}: GeneratedOutputCountsProps): ReactElement {
  const fileNoun = fileCount === 1 ? 'file' : 'files';
  const directoryNoun = directoryCount === 1 ? 'directory' : 'directories';
  const hasFileCount = fileCount !== undefined;
  const hasDirectoryCount = directoryCount !== undefined;

  const fileStatus = `${fileCount} generated ${fileNoun} ${labelSuffix}`;
  const directoryStatus = `${directoryCount} generated ${directoryNoun} ${labelSuffix}`;

  const renderedFileChip = hasFileCount && (
    <CountBadge
      icon={Files}
      label={fileCount}
      statusLabel={fileStatus}
    />
  );

  const renderedDirectoryChip = hasDirectoryCount && (
    <CountBadge
      icon={Folders}
      label={directoryCount}
      statusLabel={directoryStatus}
    />
  );

  return (
    <Stack
      direction="row"
      spacing={1}
    >
      {renderedFileChip}
      {renderedDirectoryChip}
    </Stack>
  );
}

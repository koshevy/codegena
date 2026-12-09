import {
  ProgrammingLanguageIcon,
  resolveProgrammingLanguage,
} from '@codegena/ui-unified/icons';
import Box from '@mui/material/Box';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import {
  Handle,
  type Node,
  type NodeProps,
  Position,
} from '@xyflow/react';
import clsx from 'clsx';
import { FileOutput } from 'lucide-react';
import type { ReactElement } from 'react';

import type { FileFlowNodeData } from './file-flow-node-data';
import { fileNodeClasses, FileNodeStyles } from './file-node.styles';
import { useConnectedHandleVisibility } from './flow-elements';

type FileFlowNode = Node<FileFlowNodeData, 'file'>;

export function FileNode({
  data: {
    fileName,
    hideUnconnectedHandles,
    isBarrel,
    programmingLanguage = 'TypeScript',
  },
}: NodeProps<FileFlowNode>): ReactElement {
  const connectionStyles = useConnectedHandleVisibility(hideUnconnectedHandles);

  const renderedBarrel = isBarrel && (
    <Typography
      className={fileNodeClasses.barrel}
      component="div"
      variant="body1"
    >
      <FileOutput
        aria-hidden
        size="1.5rem"
        strokeWidth={1.5}
      />
      Barrel file
    </Typography>
  );

  return (
    <FileNodeStyles
      className={clsx({
        [fileNodeClasses.root]: true,
        [fileNodeClasses.barrelFile]: isBarrel,
      })}
    >
      <Handle
        type="target"
        position={Position.Left}
        style={connectionStyles.target}
      />
      <Tooltip
        title={`File ./${fileName}`}
      >
        <Box
          aria-level={3}
          aria-label={`File ${fileName}`}
          className={fileNodeClasses.header}
          role="heading"
        >
          <ProgrammingLanguageIcon
            language={resolveProgrammingLanguage(programmingLanguage)}
          />
          <Box
            className={fileNodeClasses.text}
          >
            <Typography
              className={fileNodeClasses.name}
              component="span"
              noWrap
              variant="h6"
            >
              {fileName}
            </Typography>
          </Box>
        </Box>
      </Tooltip>
      {renderedBarrel}
      <Handle
        type="source"
        position={Position.Right}
        style={connectionStyles.source}
      />
    </FileNodeStyles>
  );
}

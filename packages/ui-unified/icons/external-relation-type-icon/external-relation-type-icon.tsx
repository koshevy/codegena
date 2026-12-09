import { FileInput, FileOutput, ScanBox } from 'lucide-react';
import type { ReactElement } from 'react';

import { ExternalRelationTypeIconStyles } from './external-relation-type-icon.styles';

export type ExternalRelationType = 'import' | 'export';

const iconsByRelation = {
  export: FileOutput,
  import: FileInput,
  package: ScanBox,
};

interface ExternalRelationTypeIconProps {
  relationType: keyof typeof iconsByRelation;
}

export function ExternalRelationTypeIcon({
  relationType,
}: ExternalRelationTypeIconProps): ReactElement {
  const Icon = iconsByRelation[relationType];

  return (
    <ExternalRelationTypeIconStyles
      aria-hidden
      component="span"
    >
      <Icon size=".9rem" />
    </ExternalRelationTypeIconStyles>
  );
}

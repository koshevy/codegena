import type { ReactElement } from 'react';

import { FeatureOverviewIllustration } from './feature-overview-illustration';
import { FeatureOverviewStyles } from './feature-overview.styles';
import { featureSectionsClasses } from './feature-sections.styles';
import { featureSteps, unifiedUiStepIndex } from './feature-steps';
import {
  featureChapterStarts,
  featureStoryHeight,
} from './feature-story';
import { FeatureTraits } from './feature-traits';
import { SectionProgress } from './section-indicator';

function getChapterHeight(index: number): string {
  const start = featureChapterStarts[index] ?? 0;
  const nextStart = featureChapterStarts[index + 1];
  const travel = (featureStoryHeight - 1) * ((nextStart ?? 1) - start);
  const height = nextStart === 1 ? travel + 1 : travel;

  return `${height * 100}svh`;
}

export function FeatureOverview(): ReactElement {
  const renderedSections = featureSteps.map(({ kicker }, index) => (
    <div
      key={kicker}
      style={{
        height: `var(--feature-overview-chapter-height, ${getChapterHeight(index)})`,
      }}
    >
      <div
        className={featureSectionsClasses.stage}
        data-unified-ui={index === unifiedUiStepIndex}
      >
        <FeatureTraits
          activeStep={index}
          isStatic
        />
        <FeatureOverviewIllustration activeStep={index} />
        <div className={featureSectionsClasses.bottomLine}>
          <SectionProgress
            current={index + 2}
            hasScrollCue
          />
        </div>
      </div>
    </div>
  ));

  return (
    <FeatureOverviewStyles
      aria-label="Landing feature sections"
      component="section"
      id="playground"
    >
      {renderedSections}
    </FeatureOverviewStyles>
  );
}

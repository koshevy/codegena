import { createContext } from 'react';

import type { TrackSectionView } from './section-tracking';

export const SectionTrackingContext = createContext<TrackSectionView | null>(null);

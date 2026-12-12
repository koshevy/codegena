export const firstLevelExample = `import type { ZeroLevel } from './zero-level';
import type { EighthLevel } from './eighth-level';

export interface FirstLevel extends ZeroLevel {
  id: string;
  children?: SecondLevel;
}

export interface SecondLevel {
  relatedItem?: FirstLevel | SecondLevel | ThirdLevel;
}

export interface ThirdLevel extends SecondLevel {
  relatedItem: FirstLevel | SecondLevel | ThirdLevel;
  anotherRelatedItem?: FirstLevel | SecondLevel | ThirdLevel | FourthLevel;
}

export interface FourthLevel extends ThirdLevel {
  anotherRelatedItem: FirstLevel | SecondLevel | ThirdLevel | FourthLevel;
  abstractProperty: Record<\`abstract-\${string}\`, unknown>;
  extendedRelatedItem?: FirstLevel | SecondLevel | ThirdLevel | FourthLevel | FifthLevel;
}

export interface FifthLevel {
  extendedRelatedItem?:
    FirstLevel | SecondLevel | ThirdLevel | FourthLevel | FifthLevel | SixthLevel;
}

export interface SixthLevel {
  extendedRelatedItem?: FirstLevel | SeventhLevel;
}

export interface SeventhLevel {
  extendedRelatedItem?:
    | FirstLevel
    | SecondLevel
    | ThirdLevel
    | FourthLevel
    | FifthLevel
    | SixthLevel
    | SeventhLevel
    | EighthLevel;
}`;

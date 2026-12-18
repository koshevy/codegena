```typescript
export interface FirstLevel {
  children?: SecondLevel;
  [k: string]: unknown;
}

export interface SecondLevel {
  relatedItem?: FirstLevel1 | SecondLevel | ThirdLevel;
  [k: string]: unknown;
}

export interface FirstLevel1 {
  children?: SecondLevel;
  [k: string]: unknown;
}

export interface ThirdLevel {
  anotherRelatedItem?:
    | FirstLevel2
    | SecondLevel
    | ThirdLevel1
    | FourthLevel
    | {
        [k: string]: unknown;
      };
  [k: string]: unknown;
}

export interface FirstLevel2 {
  children?: SecondLevel;
  [k: string]: unknown;
}

export interface ThirdLevel1 {
  anotherRelatedItem?:
    | FirstLevel2
    | SecondLevel
    | ThirdLevel1
    | FourthLevel
    | {
        [k: string]: unknown;
      };
  [k: string]: unknown;
}

export interface FourthLevel {
  abstractProperty: {
    [k: string]: unknown;
  };
  extendedRelatedItem?:
    | FirstLevel3
    | SecondLevel
    | ThirdLevel2
    | FourthLevel1
    | FifthLevel
    | {
        [k: string]: unknown;
      };
  [k: string]: unknown;
}

export interface FirstLevel3 {
  children?: SecondLevel;
  [k: string]: unknown;
}

export interface ThirdLevel2 {
  anotherRelatedItem?:
    | FirstLevel2
    | SecondLevel
    | ThirdLevel1
    | FourthLevel
    | {
        [k: string]: unknown;
      };
  [k: string]: unknown;
}

export interface FourthLevel1 {
  abstractProperty: {
    [k: string]: unknown;
  };
  extendedRelatedItem?:
    | FirstLevel3
    | SecondLevel
    | ThirdLevel2
    | FourthLevel1
    | FifthLevel
    | {
        [k: string]: unknown;
      };
  [k: string]: unknown;
}

export interface FifthLevel {
  extendedRelatedItem?: FirstLevel4 | SecondLevel | ThirdLevel3 | FourthLevel2 | FifthLevel | SixthLevel;
  [k: string]: unknown;
}

export interface FirstLevel4 {
  children?: SecondLevel;
  [k: string]: unknown;
}

export interface ThirdLevel3 {
  anotherRelatedItem?:
    | FirstLevel2
    | SecondLevel
    | ThirdLevel1
    | FourthLevel
    | {
        [k: string]: unknown;
      };
  [k: string]: unknown;
}

export interface FourthLevel2 {
  abstractProperty: {
    [k: string]: unknown;
  };
  extendedRelatedItem?:
    | FirstLevel3
    | SecondLevel
    | ThirdLevel2
    | FourthLevel1
    | FifthLevel
    | {
        [k: string]: unknown;
      };
  [k: string]: unknown;
}

export interface SixthLevel {
  extendedRelatedItem?: FirstLevel5 | SeventhLevel;
  [k: string]: unknown;
}

export interface FirstLevel5 {
  children?: SecondLevel;
  [k: string]: unknown;
}

export interface SeventhLevel {
  extendedRelatedItem?:
    | FirstLevel6
    | SecondLevel
    | ThirdLevel4
    | FourthLevel3
    | FifthLevel
    | SixthLevel
    | SeventhLevel
    | {
        [k: string]: unknown;
      };
  [k: string]: unknown;
}

export interface FirstLevel6 {
  children?: SecondLevel;
  [k: string]: unknown;
}

export interface ThirdLevel4 {
  anotherRelatedItem?:
    | FirstLevel2
    | SecondLevel
    | ThirdLevel1
    | FourthLevel
    | {
        [k: string]: unknown;
      };
  [k: string]: unknown;
}

export interface FourthLevel3 {
  abstractProperty: {
    [k: string]: unknown;
  };
  extendedRelatedItem?:
    | FirstLevel3
    | SecondLevel
    | ThirdLevel2
    | FourthLevel1
    | FifthLevel
    | {
        [k: string]: unknown;
      };
  [k: string]: unknown;
}
```

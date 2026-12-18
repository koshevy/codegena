```typescript
export type Shape = ShapeOneOf | ShapeOneOf1;

export interface ShapeOneOf {
    /**
     *
     */
    radius: number;
}

export interface ShapeOneOf1 {
    /**
     *
     */
    side: number;
}
```

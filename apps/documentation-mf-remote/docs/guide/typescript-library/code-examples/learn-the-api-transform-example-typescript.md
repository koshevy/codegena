```typescript
import {
  factory,
  isPropertySignature,
  type Node,
  type SourceFile,
  SyntaxKind,
  transform,
  type TransformationContext,
  visitEachChild,
} from 'typescript';

const makeReadonly = (context: TransformationContext) => (root: SourceFile) => {
  const visit = (node: Node): Node => (
    isPropertySignature(node)
      ? factory.updatePropertySignature(
          node,
          [factory.createModifier(SyntaxKind.ReadonlyKeyword), ...(node.modifiers ?? [])],
          node.name,
          node.questionToken,
          node.type,
        )
      : visitEachChild(node, visit, context)
  );

  return visitEachChild(root, visit, context);
};

groups.forEach((group) => {
  [group.sourceFile] = transform(group.sourceFile, [makeReadonly]).transformed;
});

// toString() prints the transformed file
await groups.find(({ fileName }) => fileName === 'pets/_common/pet.ts')?.toString();
// export interface Pet {
//   readonly id: number;
//   readonly name: string;
//   readonly tag?: string;
// }
```

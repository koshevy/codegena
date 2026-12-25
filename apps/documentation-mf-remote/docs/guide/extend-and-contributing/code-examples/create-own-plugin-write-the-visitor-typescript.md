```typescript
import type { TransitiveNode } from '@codegena/oas3-core/transitive-node';
import { createFallbackType } from '@codegena/oas3-typescript/ast-utils';
import type {
  ProgrammingLanguageInfo,
  UltimateParserVisitor,
  UltimateParserVisitorResult,
  UltimateParserVisitorResultGroup,
} from '@codegena/oas3-core/ultimate-parser';
import {
  addSyntheticLeadingComment,
  factory,
  type Node,
  type SourceFile,
  SyntaxKind,
} from 'typescript';

type Group = UltimateParserVisitorResultGroup<SourceFile, Node>;
type Result = UltimateParserVisitorResult<Node>;

const defaultCopyrightText = [
  'This code is generated automatically from SuperCompany\'s own API specification.',
  'It is the property of SuperCompany, the result of its employees\' work',
  'and its intellectual property.',
].join('\n');

export default class CopyrightParserVisitor implements UltimateParserVisitor<Node, SourceFile> {
  private readonly copyrightText: string;

  // The CLI passes only { sourceLocation }, so it gets the default text
  constructor({ copyrightText = defaultCopyrightText }: { copyrightText?: string } = {}) {
    this.copyrightText = copyrightText;
  }

  // Gets the generated TypeScript files and adds the copyright to each of them
  setPrimaryGroups(groups: readonly Group[]): void {
    groups.forEach((group) => {
      group.sourceFile = this.addCopyright(group.sourceFile);
    });
  }

  // Adds no files of its own
  async groupInSeparatedFiles(): Promise<Group[]> {
    return [];
  }

  groupInSingleFile(): Group {
    throw new Error('CopyrightParserVisitor works in separateFiles mode only');
  }

  // Renders nothing for the schema nodes
  renderTransitiveNodeWithoutImports(
    { transitiveNode }: { transitiveNode: TransitiveNode },
  ): Result {
    return this.createFallbackType(transitiveNode);
  }

  async renderTransitiveNodeImports(): Promise<Node[]> {
    return [];
  }

  createFallbackType(transitiveNode: TransitiveNode): Result {
    return {
      ...this.getProgrammingLanguageInfo(),
      ast: createFallbackType(),
      relativeFilePath: '',
      toString: async () => '',
      transitiveNode,
    };
  }

  getProgrammingLanguageInfo(): ProgrammingLanguageInfo {
    return { programmingLanguage: 'TypeScript', programmingLanguageVersion: '6.x' };
  }

  private addCopyright(sourceFile: SourceFile): SourceFile {
    const [firstStatement, ...otherStatements] = sourceFile.statements;

    if (!firstStatement) {
      return sourceFile;
    }

    const lines = [...this.copyrightText.split('\n'), '', '@packageDocumentation'];
    const tsdoc = ['*', ...lines.map((line) => ` * ${line}`.trimEnd()), ' '].join('\n');

    return factory.updateSourceFile(sourceFile, [
      addSyntheticLeadingComment(
        firstStatement, SyntaxKind.MultiLineCommentTrivia, tsdoc, true,
      ),
      ...otherStatements,
    ]);
  }
}
```

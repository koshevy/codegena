```typescript
import {
  formatFiles,
  joinPathFragments,
  type Tree,
} from '@nx/devkit';
import { jsonSchemaToTypescript } from '@codegena/oas3-typescript';

export interface ApiTypesGeneratorSchema {
  outputDirectory: string;
  spec: string;
}

export default async function apiTypesGenerator(
  tree: Tree,
  { outputDirectory, spec }: ApiTypesGeneratorSchema,
): Promise<void> {
  const groups = await jsonSchemaToTypescript({
    jsoncTextData: tree.read(spec, 'utf-8') ?? '',
    mode: 'separateFiles',
    srcFileId: spec,
  });

  // Traverse or update groups here. See Learn the API.
  const files = await Promise.all(groups.map(async (group) => ({
    path: joinPathFragments(outputDirectory, group.fileName),
    text: await group.toString(),
  })));

  files.forEach(({ path, text }) => {
    tree.write(path, `${text}\n`);
  });

  await formatFiles(tree);
}
```

import { jsonSchemaToTypescript } from '@codegena/oas3-typescript';
import { createRequire } from 'node:module';
import { posix } from 'pathe';
import {
  createSourceFile, type Expression, type FunctionDeclaration, isAsExpression,
  isFunctionDeclaration, isIdentifier, isImportDeclaration, isNamedImports,
  isObjectLiteralExpression, isPropertyAssignment, isStringLiteral, isVariableStatement,
  ScriptTarget,
} from 'typescript';

import AjvValidators from './index';

// Prettier loads ES modules, which Jest's CommonJS runtime cannot import.
jest.mock('prettier', () => ({ format: async (text: string) => text }));
jest.mock('@codegena/oas3-typescript/prettier-options', () => ({
  getPrettierOptions: async () => ({}),
}));

const resolveSpec = createRequire(__filename).resolve;

/**
 * A top-level name in a guard file: an AJV validator, a reference to another
 * name (an alias, a delegating function or an import), or a constant value.
 */
type Binding
  = | { validator: FunctionDeclaration }
    | { file?: string; target: string }
    | { value: string };

async function renderGuardFiles(fileName: string): Promise<Map<string, string>> {
  const groups = await jsonSchemaToTypescript({
    mode: 'separateFiles',
    srcFilePath: resolveSpec(`@codegena/oas3-example-specs/${fileName}`),
  }, [new AjvValidators()]);

  const guards = groups.filter((group) => group.fileName.startsWith('_ajv-validators/'));

  return new Map(await Promise.all(guards.map(async (group) => (
    [group.fileName, await group.toString()] as const
  ))));
}

function readValue(value: Expression | undefined): Binding {
  const expression = value && isAsExpression(value) ? value.expression : value;

  if (expression && isIdentifier(expression)) {
    return { target: expression.text };
  }

  // AJV calls a referenced validator through `{ validate }`.
  const validate = expression && isObjectLiteralExpression(expression)
    && expression.properties.find((property) => property.name?.getText() === 'validate');
  const target = validate && (isPropertyAssignment(validate)
    ? validate.initializer.getText()
    : /return (\w+)/.exec(validate.getText())?.[1]);

  return target ? { target } : { value: expression?.getText() ?? '' };
}

function readBindings(fileName: string, text: string): Map<string, Binding> {
  const source = createSourceFile(fileName, text, ScriptTarget.Latest, true);
  const bindings = new Map<string, Binding>();

  source.statements.forEach((statement) => {
    if (isFunctionDeclaration(statement) && statement.name) {
      const delegate = /^\s*const valid = (\w+)\(data, options\);/m
        .exec(statement.body?.getText() ?? '');

      bindings.set(statement.name.text, delegate
        ? { target: delegate[1] }
        : { validator: statement });
    }
    else if (isVariableStatement(statement)) {
      statement.declarationList.declarations.forEach((declaration) => (
        bindings.set(declaration.name.getText(), readValue(declaration.initializer))
      ));
    }
    else if (isImportDeclaration(statement) && isStringLiteral(statement.moduleSpecifier)
      && !statement.importClause?.isTypeOnly) {
      const path = posix.join(posix.dirname(fileName), statement.moduleSpecifier.text);
      const imports = statement.importClause?.namedBindings;

      if (imports && isNamedImports(imports)) {
        imports.elements.forEach((element) => bindings.set(element.name.text, {
          file: `${path}.ts`, target: (element.propertyName ?? element.name).text,
        }));
      }
    }
  });

  return bindings;
}

// Follows aliases, delegates and imports to the validator or constant a name means.
function resolveName(
  files: Map<string, Map<string, Binding>>, fileName: string, name: string,
): string {
  let place = { file: fileName, name };
  let binding = files.get(fileName)?.get(name);

  while (binding && 'target' in binding) {
    place = { file: binding.file ?? place.file, name: binding.target };
    binding = files.get(place.file)?.get(place.name);
  }

  if (!binding) {
    throw new Error(`Missing ${place.name} in ${place.file}`);
  }

  return 'value' in binding ? binding.value : `${place.file}#${place.name}`;
}

// Lists AJV validators declared more than once with the same code, the same
// constants and the same called validators.
function findCopies(texts: Map<string, string>): string[][] {
  const files = new Map([...texts].map(([fileName, text]) => (
    [fileName, readBindings(fileName, text)]
  )));

  const places = new Map<string, string[]>();

  files.forEach((bindings, fileName) => bindings.forEach((binding, name) => {
    // Matrix guards also declare the `validateOne` and `validateAny` helpers.
    if (!('validator' in binding) || !/^validate\d+$/.test(name)) {
      return;
    }

    const key = binding.validator.getText().replaceAll(/[\w$]+/g, (word) => {
      if (word === name) {
        return 'self';
      }

      return bindings.has(word) ? resolveName(files, fileName, word) : word;
    });

    places.set(key, [...places.get(key) ?? [], `${fileName}#${name}`]);
  }));

  return [...places.values()].filter((copies) => copies.length > 1);
}

describe('AJV validators shared between guard files', () => {
  it.each(['pet-store.json', 'oas3-onepassword-connect.json', 'oas3-glide.json'])(
    'declares every validator of %s once',
    async (fileName) => {
      const files = await renderGuardFiles(fileName);

      expect(files.size).toBeGreaterThan(0);
      expect(findCopies(files)).toEqual([]);
    },
    120_000,
  );

  it('imports the Petstore pet validator instead of copying it', async () => {
    const files = await renderGuardFiles('pet-store.json');
    const request = files.get('_ajv-validators/pets/create-pet/is-request-create-pet.ts');
    const petImport = /import \{ isPet as validate\d+Shared \} from "\.\.\/_common/;

    expect(request).toMatch(petImport);
    expect(request).not.toMatch(/^const schema\d+/m);
  });
});

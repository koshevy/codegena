import { testWithBrowserDiagnostics as test } from '@codegena/util-e2e';
import { expect, type Locator } from '@playwright/test';
import assert from 'node:assert/strict';

const sections = [
  { path: '/roadmap-and-status', title: 'Roadmap and status' },
  { path: '/guide/get-started', title: 'Get started' },
  { path: '/core-features/overview', title: 'Overview' },
  {
    path: '/guide/extend-and-contributing/create-own-plugin',
    title: 'Create own plugin',
  },
  {
    path: '/guide/extend-and-contributing/contribute',
    title: 'Contribute to the Codegena',
  },
  { path: '/quality/security', title: 'Security' },
  { path: '/quality/personal-data-privacy', title: 'Personal data privacy' },
  { path: '/overview/faq', title: 'FAQ' },
  { path: '/blog', title: 'Blog' },
  { path: '/about', title: 'About' },
  { path: '/contacts', title: 'Contacts' },
  { path: '/overview/why', title: 'Why Codegena?' },
  { path: '/overview/comparisons', title: 'Comparisons' },
  { path: '/overview/promising-areas', title: 'Promising areas' },
  { path: '/guide/ui-playground/work-locally', title: 'Work locally' },
  { path: '/guide/typescript-library/learn-the-api', title: 'Learn the API' },
  { path: '/guide/typescript-library/practical-cases', title: 'Practical cases' },
  { path: '/guide/plugins/ajv-validators', title: 'AJV precompiled validators plugin' },
  {
    path: '/quality/testing-and-quality-assurance',
    title: 'Testing and Quality Assurance',
  },
];

const openApiTools = [
  'Codegena',
  'openapi-typescript',
  'Orval',
  'Hey API',
  'Kubb',
  'OpenAPI Generator',
];

const jsonSchemaTools = [...openApiTools, 'json-schema-to-typescript', 'quicktype'];

const jsonSchemaLabels = ['Source schema', ...jsonSchemaTools];
const openApiLabels = ['Source OpenAPI', ...openApiTools];

const comparisons = [
  {
    feature: 'Text patterns as literal types',
    results: { Codegena: /id: `user-\$\{string\}`;/, Orval: 'id: string;' },
    source: '"pattern": "^user-[0-9]+$"',
  },
  {
    feature: 'Array tuples',
    results: { Codegena: '...string[],', quicktype: 'logLine: string[];' },
    source: '"prefixItems"',
  },
  {
    feature: 'Extra and patterned keys',
    results: {
      'Codegena': /Record<`title-\$\{string\}`, string>/,
      'Hey API': '[key: string]: string | undefined;',
    },
    source: '"patternProperties"',
  },
  {
    feature: 'Extending named objects',
    results: {
      Codegena: 'export interface Article extends Entity {',
      Orval: 'export type Article = Entity;',
    },
    source: '"$ref": "#/$defs/Entity"',
  },
  {
    feature: 'Dependent properties',
    results: { Codegena: 'cardNumber?: never;', Kubb: 'cardNumber?: string;' },
    source: '"dependentRequired"',
  },
  {
    feature: 'Union: several types in type',
    results: {
      'Codegena': 'export type Id = number | string;',
      'OpenAPI Generator': 'export interface Id {',
      'quicktype': 'value?: number | string;',
    },
    source: '"type": ["string", "integer"]',
  },
  {
    feature: 'Union: anyOf',
    results: { Codegena: 'export type Contact =', quicktype: 'email?: string;' },
    source: '"anyOf"',
  },
  {
    feature: 'Union: oneOf',
    results: {
      'Codegena': 'side?: never;',
      'OpenAPI Generator': 'ShapeOneOf | ShapeOneOf1;',
    },
    source: '"oneOf"',
  },
  {
    feature: 'Intersection: inline branches merge into one type',
    results: { 'Codegena': 'export interface Inline {', 'Hey API': 'a?: string;' },
    source: '"required": ["a", "b"]',
  },
  {
    feature: 'Intersection: named bases stay named',
    results: {
      Codegena: 'export type Article = Entity & {',
      quicktype: 'do you have an impossible type in your schema?',
    },
    source: '"createdAt": { "type": "number", "description": "Unix time" }',
  },
  {
    feature: 'Intersection: hard cases with complex objects',
    results: {
      'Codegena': /`CORE_PROP_\$\{string\}`/,
      'Hey API': 'export type InlineObjectCompositionPatterns = unknown;',
    },
    source: 'whole schema at GitHub',
  },
  {
    feature: 'Negation',
    results: { Codegena: 'password?: never;', quicktype: 'null | string;' },
    source: '"not": { "const": "admin" }',
  },
  {
    feature: 'Conditionals',
    results: { 'Codegena': 'address: string;', 'Hey API': 'address?: string;' },
    source: '"then": { "required": ["address"] }',
  },
  {
    feature: 'Recursion and cycles',
    results: { Codegena: 'children?: TreeNode[];', quicktype: 'PersonElement[]' },
    source: '"$ref": "#/$defs/TreeNode"',
  },
  {
    feature: 'Long recursions',
    results: {
      Codegena: 'export interface ThirdLevel extends SecondLevel {',
      Orval: 'export type FirstLevel = ZeroLevel;',
    },
    source: 'whole schema at GitHub',
  },
  {
    feature: 'Dynamic references',
    results: { Codegena: 'total?: Money;', Orval: 'total?: unknown;' },
    source: '"$dynamicRef": "#money"',
  },
];

const openApiComparisons = [
  {
    feature: 'Requests for every content type',
    results: {
      'Codegena': 'export type RequestCreatePet<',
      'Hey API': 'body: NewPet;',
      'Orval': 'NewPet | PetForm | PetUpload | PetCsv',
    },
    source: '"operationId": "createPet"',
  },
  {
    feature: 'Responses for every status and content type',
    results: {
      'Codegena': 'export type ResponseSavePet<',
      'Hey API': 'export type SavePetErrors = {',
      'OpenAPI Generator': 'Promise<UpdatedPet>',
    },
    source: '"operationId": "savePet"',
  },
  {
    feature: 'Parameters and headers',
    results: {
      'Codegena': 'export type ResponseHeadersListPets<',
      'Kubb': 'export type ListPetsCookies = {',
      'Orval': 'params: ListPetsParams',
    },
    source: '"operationId": "listPets"',
  },
  {
    feature: 'nullable',
    results: {
      'Codegena': 'nickname: null | string;',
      'Hey API': 'nickname: string | null;',
    },
    source: '"nullable": true',
  },
  {
    feature: 'True readOnly and writeOnly support',
    results: {
      'Codegena': 'export type UserReadable = Omit<User, \'password\'>;',
      'Hey API': 'export type UserWritable = {',
      'openapi-typescript': 'password: $Write<string>;',
    },
    source: '"readOnly": true',
  },
  {
    feature: 'discriminator',
    results: {
      'Codegena': /Cat & \{\s+petType: 'cat';\s+\}\)/,
      'openapi-typescript': 'petType: "cat";',
    },
    source: '"propertyName": "petType"',
  },
  {
    feature: 'Webhooks',
    results: {
      'Codegena': 'Nothing about the webhook',
      'openapi-typescript': 'export interface webhooks {',
    },
    source: '"webhooks"',
  },
  {
    feature: 'Callbacks',
    results: {
      'Codegena': 'Nothing about the callback',
      'Kubb': 'export type Adoption = {',
    },
    source: '"callbacks"',
  },
];

test('returns to the Docs home from a missing page', async ({ page }) => {
  await page.goto('/404.html');

  const main = page.getByRole('main');

  await expect(main.getByRole('heading', { name: 'Page not found', level: 1 }))
    .toBeVisible();
  await expect(main.getByRole('img', { name: '404' })).toBeVisible();
  await main.getByRole('link', { name: 'Back to Docs' }).click();

  await expect(page).toHaveURL('/');
  await expect(page.getByRole('heading', { name: 'Codegena Documentation', level: 1 }))
    .toBeVisible();
});

sections.forEach(({ path, title }) => {
  test(`opens ${title} directly`, async ({ page }) => {
    await page.goto(path);

    await expect(page.getByRole('heading', {
      name: title,
      exact: true,
      level: 1,
    })).toBeVisible();

    await expect(page.getByRole('contentinfo', {
      name: 'Site footer',
    })).toHaveCount(0);
  });
});

test('expands a question on the FAQ page', async ({ page }) => {
  await page.goto('/overview/faq');

  const article = page.getByRole('article');
  const question = article.getByRole('button', {
    name: 'Should I use the CLI or the library?',
  });

  await expect(article.locator('.theme-doc-markdown').getByRole('heading', {
    level: 2,
  })).toHaveText([
    /^Basics/,
    /^Using Codegena/,
    /^Extending Codegena/,
    /^Playground/,
    /^Project/,
  ]);

  const questionHeading = article.getByRole('heading', {
    level: 3,
    name: 'Should I use the CLI or the library?',
  });

  await expect(questionHeading).toHaveCSS('font-size', '14.56px');
  await expect(questionHeading).toHaveCSS('margin-block-start', '0px');
  await expect(questionHeading).toHaveCSS('margin-block-end', '0px');
  await expect(question).toHaveAttribute('aria-expanded', 'false');
  await question.click();
  await expect(question).toHaveAttribute('aria-expanded', 'true');
  await expect(article.getByRole('region', {
    name: 'Should I use the CLI or the library?',
  })).toBeVisible();
});

const validationQuestion = 'How do I validate requests and responses at runtime?';
const pluginsQuestion = 'Can I use multiple plugins together?';

test('FAQ permalinks open the linked answer on load and history navigation', async ({
  page,
}) => {
  await page.goto('/overview/faq#runtime-validation');

  const article = page.getByRole('article');
  const validation = article.getByRole('button', { name: validationQuestion });
  const plugins = article.getByRole('button', { name: pluginsQuestion });
  const answer = article.getByRole('region', { name: validationQuestion });

  await expect(validation).toHaveAttribute('aria-expanded', 'true');
  await expect(validation).toBeInViewport();
  await expect(answer).toContainText('type guards');
  await expect(plugins).toHaveAttribute('aria-expanded', 'false');

  await plugins.press('Enter');

  const link = article.getByRole('link', { name: `Permalink to ${pluginsQuestion}` });

  await expect(link).toHaveAttribute('href', '#multiple-plugins');
  await link.click();
  await expect(page).toHaveURL(/\/overview\/faq\/?#multiple-plugins$/);
  await expect(answer).toBeVisible();
  await validation.click();
  await expect(answer).toBeHidden();

  await page.goBack();
  await expect(validation).toHaveAttribute('aria-expanded', 'true');
  await expect(validation).toBeInViewport();
  await expect(plugins).toHaveAttribute('aria-expanded', 'true');

  await plugins.click();
  await expect(plugins).toHaveAttribute('aria-expanded', 'false');
  await page.goForward();
  await expect(plugins).toHaveAttribute('aria-expanded', 'true');
  await expect(plugins).toBeInViewport();

  await page.reload();
  await expect(plugins).toHaveAttribute('aria-expanded', 'true');
  await expect(plugins).toBeInViewport();
  await expect(validation).toHaveAttribute('aria-expanded', 'false');
});

test('FAQ inline code links use the same color as the other links', async ({
  page,
}) => {
  await page.goto('/overview/faq');

  const question = 'Can the CLI read JSON, JSONC and YAML from a file, a URL or stdin?';
  const article = page.getByRole('article');
  const answer = article.getByRole('region', { name: question });
  const convert = answer.getByRole('link', { name: 'convert', exact: true });
  const input = answer.getByRole('link', { name: 'standard input (stdin)' });

  await article.getByRole('button', { name: question }).click();
  await expect(convert).toBeVisible();

  const linkColor = await input.evaluate((element) => getComputedStyle(element).color);

  await expect(convert.getByRole('code')).toHaveCSS('color', linkColor);
  await expect(answer).not.toHaveCSS('color', linkColor);
  await convert.click();
  await expect(page).toHaveURL(/\/guide\/cli\/?#generate-types$/);
});

test.describe('Static FAQ', { tag: '@docs-build' }, () => {
  test.use({ javaScriptEnabled: false });

  test('reads all answers and follows question permalinks without JavaScript', async ({
    page,
  }) => {
    await page.goto('/overview/faq');

    const article = page.getByRole('article');
    const questions = article.getByRole('heading', { level: 3, name: /\?$/ });
    const answers = article.getByRole('region', { name: /\?$/ });
    const permalinks = article.getByRole('link', { name: /^Permalink to / });

    const question = article.getByRole('heading', { name: validationQuestion });
    const toggle = article.getByRole('button', { name: validationQuestion });

    const validation = article.getByRole('region', { name: validationQuestion });
    const link = validation.getByRole('link', { name: /^Permalink to / });

    await expect(question).toBeVisible();
    await expect(toggle).toHaveCount(0);
    await expect(validation).toContainText('type guards');
    await expect(article.getByRole('region', { name: 'Who maintains Codegena?' }))
      .toContainText('Alexander Koshevoy');

    const total = await questions.count();

    await expect(answers).toHaveCount(total);
    await expect(permalinks).toHaveCount(total);

    const targets = await permalinks.evaluateAll((links) => links.map((element) => {
      const id = element.getAttribute('href')?.slice(1);

      return id && document.getElementById(id)?.contains(element) ? id : null;
    }));

    const uniqueTargets = new Set(targets);

    expect(uniqueTargets).not.toContain(null);
    expect(uniqueTargets.size).toBe(total);
    await link.click();
    await expect(page).toHaveURL(/\/overview\/faq\/?#runtime-validation$/);
    await expect(question).toBeInViewport();
    await validation.getByRole('link', { name: 'AJV validators plugin' }).click();
    await expect(page).toHaveURL(/\/guide\/plugins\/ajv-validators/);
  });

  test('follows the FAQ links to the roadmap and CLI without JavaScript', async ({
    page,
  }) => {
    await page.goto('/overview/faq');

    const article = page.getByRole('article');
    const input = article.getByRole('region', {
      name: /^Can the CLI resolve external \$ref links/,
    });

    await input.getByRole('link', { name: 'roadmap' }).click();
    await expect(page).toHaveURL(/\/roadmap-and-status\/?#external-refs$/);
    await expect(article.getByRole('link', { name: 'External $ref in the CLI' }))
      .toBeInViewport();
    await expect(article.getByText('Essential plugins', { exact: true })).toBeVisible();
    await expect(article.getByText('Faster generation', { exact: true })).toBeVisible();
    await expect(article.getByText('Result patching', { exact: true })).toBeVisible();
    await expect(article.getByText('Plugins for external apps', { exact: true }))
      .toBeVisible();

    await page.goBack();

    const ci = article.getByRole('region', {
      name: 'Can I make CI fail on generation warnings?',
    });

    await ci.getByRole('link', { name: 'CLI', exact: true }).click();
    await expect(page).toHaveURL(/\/guide\/cli\/?#terminal-output$/);

    const header = page.getByRole('navigation', { name: 'Main', exact: true });

    const heading = article.getByRole('heading', {
      name: 'Streams, colors and exit codes',
    });

    await expect(heading).toBeInViewport();

    const headerBounds = await header.boundingBox();
    const headingBounds = await heading.boundingBox();

    assert(headerBounds && headingBounds);
    expect(headingBounds.y).toBeGreaterThanOrEqual(headerBounds.y + headerBounds.height);
  });
});

function getComparisonRow(article: Locator, feature: string): Locator {
  const link = article.page().getByRole('link', { name: feature, exact: true });

  return article.getByRole('row').filter({ has: link });
}

async function getSelectedComparisonPanel(tabs: Locator): Promise<Locator> {
  const selectedTab = tabs.getByRole('tab', { selected: true });
  const panelId = await selectedTab.getAttribute('aria-controls');

  assert(panelId, 'The selected comparison tab should identify its panel.');

  const page = tabs.page();

  return page.getByRole('tabpanel').and(page.locator(`[id="${panelId}"]`));
}

test.describe('Static comparisons', { tag: '@docs-build' }, () => {
  test.use({ javaScriptEnabled: false });

  test('shows each source and result in order without JavaScript', async ({ page }) => {
    await page.goto('/overview/comparisons');

    const article = page.getByRole('article');
    const panels = article.getByRole('tabpanel');
    const labels = panels.getByRole('heading', { level: 4 });
    const code = page.getByRole('region', { name: /code example$/ });
    const sourceLink = page.getByRole('link', { name: 'whole schema at GitHub' });

    const expectedLabels = [
      ...comparisons.flatMap(() => jsonSchemaLabels),
      ...openApiComparisons.flatMap(() => openApiLabels),
      ...openApiTools,
      ...jsonSchemaLabels,
      ...jsonSchemaLabels,
      'Source schema', 'Codegena', 'Hey API', 'Kubb',
    ];

    const row = getComparisonRow(article, 'Array tuples');

    const overflow = await page.locator('html').evaluate((root) => (
      root.scrollWidth - root.clientWidth
    ));

    expect(overflow).toBe(0);
    await expect(row.getByRole('cell')).toHaveText([
      'Array tuples',
      'Supported',
      'Incompletely supported',
      'Supported',
      'Incompletely supported',
      'Supported',
      'Not supported',
      'Incompletely supported',
      'Not supported',
    ]);
    await expect(article.getByRole('tablist')).toHaveCount(0);
    await expect(labels).toHaveText(expectedLabels);
    await expect(panels.filter({ has: code.or(sourceLink) }))
      .toHaveCount(expectedLabels.length);
    await expect(panels.first()).toContainText(comparisons[0].source);
    await expect(panels.nth(1)).toContainText('export interface User');
    await expect(panels.last()).toContainText('const { files } = await createKubb');
  });
});

test('keeps comparison selections across anchors and mounts only active code', async ({
  page,
}) => {
  await page.goto('/overview/comparisons#dependent-properties');

  const article = page.getByRole('article');
  const inactivePanels = article.getByRole('tabpanel', { includeHidden: true })
    .and(article.locator('[hidden]'));

  const inactiveEditors = inactivePanels.getByRole('region', { includeHidden: true });
  const dependencies = article.getByRole('tablist', { name: 'Dependent properties' });
  const dependencyCodegena = dependencies.getByRole('tab', {
    name: 'Codegena',
    exact: true,
  });

  await expect(dependencies.getByRole('tab', { name: 'Source schema', exact: true }))
    .toHaveAttribute('aria-selected', 'true');
  await expect(inactiveEditors).toHaveCount(0);
  await dependencyCodegena.click();

  const dependencyExample = await getSelectedComparisonPanel(dependencies);

  await expect(dependencyExample.getByRole('region'))
    .toContainText('export type Payment');
  await expect(inactiveEditors).toHaveCount(0);
  await article.getByRole('link', { name: 'Long recursions', exact: true }).click();
  await expect(page).toHaveURL(/#long-recursions$/);
  await expect(article.getByRole('heading', {
    name: /^Long recursions/,
    level: 3,
  })).toBeInViewport();

  const recursions = article.getByRole('tablist', { name: 'Long recursions' });
  const recursionCodegena = recursions.getByRole('tab', {
    name: 'Codegena',
    exact: true,
  });

  await recursionCodegena.click();
  await expect(recursionCodegena).toHaveAttribute('aria-selected', 'true');
  await page.goBack();
  await expect(page).toHaveURL(/#dependent-properties$/);
  await expect(dependencyCodegena).toHaveAttribute('aria-selected', 'true');
  await expect(recursionCodegena).toHaveAttribute('aria-selected', 'true');
  await expect(inactiveEditors).toHaveCount(0);
});

test('lists features and tools on the Comparisons page', async ({ page }) => {
  await page.goto('/overview/comparisons');

  const article = page.getByRole('article');
  const jsonSchemaSummary = article.getByRole('table').filter({
    has: page.getByRole('link', {
      name: 'Text patterns as literal types',
      exact: true,
    }),
  });

  const openApiSummary = article.getByRole('table').filter({
    has: page.getByRole('link', {
      name: 'Requests for every content type',
      exact: true,
    }),
  });

  await expect(article.locator('.theme-doc-markdown').getByRole('heading', {
    level: 2,
  })).toHaveText([
    /^JSON Schema features summarised/,
    /^OpenAPI3 Schema features summarised/,
    /^API features summarised/,
    /^Stress test/,
    /^JSON Schema features in detail/,
    /^OpenAPI3 features in detail/,
    /^API features in detail/,
    /^Conclusion/,
  ]);
  await expect(jsonSchemaSummary.getByRole('columnheader')).toHaveText([
    'Feature',
    ...jsonSchemaTools,
  ]);
  await expect(openApiSummary.getByRole('columnheader')).toHaveText([
    'Feature',
    ...openApiTools,
  ]);
  await expect(article.getByRole('tablist')).toHaveCount(
    comparisons.length + openApiComparisons.length + 4,
  );
});

comparisons.forEach(({ feature, source, results }) => {
  test(`compares JSON Schema tools on the Comparisons page: ${feature}`, async ({
    page,
  }) => {
    await page.goto('/overview/comparisons');

    const article = page.getByRole('article');
    const row = getComparisonRow(article, feature);
    const tabs = article.getByRole('tablist', { name: feature, exact: true });

    await expect(row).toContainText(feature);
    await expect(row.getByRole('img', { name: /support|failed/i }))
      .toHaveCount(jsonSchemaTools.length);
    await expect(tabs.getByRole('tab')).toHaveText(jsonSchemaLabels);
    await expect(await getSelectedComparisonPanel(tabs)).toContainText(source);

    for (const [tool, result] of Object.entries(results)) {
      await tabs.getByRole('tab', { name: tool, exact: true }).click();
      await expect(await getSelectedComparisonPanel(tabs)).toContainText(result);
    }
  });
});

openApiComparisons.forEach(({ feature, results, source }) => {
  test(`compares tools on the Comparisons page: ${feature}`, async ({ page }) => {
    await page.goto('/overview/comparisons');

    const article = page.getByRole('article');
    const row = getComparisonRow(article, feature);
    const tabs = article.getByRole('tablist', { name: feature, exact: true });

    await expect(row).toContainText(feature);
    await expect(row.getByRole('img', { name: /support/i }))
      .toHaveCount(openApiTools.length);
    await expect(tabs.getByRole('tab')).toHaveText(openApiLabels);
    await expect(await getSelectedComparisonPanel(tabs)).toContainText(source);

    for (const [tool, result] of Object.entries(results)) {
      await tabs.getByRole('tab', { name: tool, exact: true }).click();
      await expect(await getSelectedComparisonPanel(tabs)).toContainText(result);
    }
  });
});

test('compares file structures across tools on the Comparisons page', async ({
  page,
}) => {
  await page.goto('/overview/comparisons');

  const feature = 'File structure';
  const article = page.getByRole('article');
  const row = getComparisonRow(article, feature);
  const tabs = article.getByRole('tablist', { name: feature, exact: true });

  await expect(row).toContainText(feature);
  await expect(
    article.getByRole('link', { name: '1Password Connect spec' }),
  ).toHaveAttribute('href', /^https:\/\/github\.com\/.+oas3-onepassword-connect\.json$/);
  await expect(tabs.getByRole('tab')).toHaveText(openApiTools);
  await expect(await getSelectedComparisonPanel(tabs))
    .toContainText('response-items-get-all.ts');

  await tabs.getByRole('tab', { name: 'Hey API', exact: true }).click();
  await expect(await getSelectedComparisonPanel(tabs)).toContainText('types.gen.ts');
});

test('compares syntax errors across tools on the Comparisons page', async ({ page }) => {
  await page.goto('/overview/comparisons');

  const feature = 'JSON and JSONC syntax error details';
  const article = page.getByRole('article');
  const row = getComparisonRow(article, feature);
  const tabs = article.getByRole('tablist', { name: feature, exact: true });

  await expect(row).toContainText(feature);
  await expect(row.getByRole('img', { exact: true, name: 'Supported' })).toHaveCount(1);
  await expect(await getSelectedComparisonPanel(tabs))
    .toContainText('// A user of the admin panel');

  await tabs.getByRole('tab', { name: 'Codegena', exact: true }).click();

  const codegenaExample = await getSelectedComparisonPanel(tabs);

  await expect(codegenaExample).toContainText('user.json:3:3');
  await expect(codegenaExample).toContainText('user.jsonc:4:3');

  await tabs.getByRole('tab', { name: 'quicktype', exact: true }).click();
  await expect(await getSelectedComparisonPanel(tabs)).toContainText('Internal error');
});

test('compares API results across tools on the Comparisons page', async ({ page }) => {
  await page.goto('/overview/comparisons');

  const feature = 'Source-aware result for JSON';
  const article = page.getByRole('article');
  const row = getComparisonRow(article, feature);
  const tabs = article.getByRole('tablist', { name: feature, exact: true });

  await expect(row).toContainText(feature);
  await expect(row.getByRole('img', { exact: true, name: 'Supported' })).toHaveCount(1);
  await expect(await getSelectedComparisonPanel(tabs)).toContainText('"title": "User"');

  await tabs.getByRole('tab', { name: 'Codegena', exact: true }).click();
  await expect(await getSelectedComparisonPanel(tabs)).toContainText('238 51');

  await tabs.getByRole('tab', { name: 'Kubb', exact: true }).click();
  await expect(await getSelectedComparisonPanel(tabs))
    .toContainText('#/components/schemas/UserRole');
});

test('shows source-aware YAML support on the Comparisons page', async ({ page }) => {
  await page.goto('/overview/comparisons');

  const article = page.getByRole('article');
  const feature = 'Source-aware result for YAML';
  const row = getComparisonRow(article, feature);
  const tabs = article.getByRole('tablist', { name: feature });

  await expect(row.getByRole('link', { name: feature })).toBeVisible();
  await expect(
    row.getByRole('cell').nth(1).getByRole('img', { name: 'Supported', exact: true }),
  ).toBeVisible();

  await tabs.getByRole('tab', { name: 'Codegena' }).click();
  await expect(await getSelectedComparisonPanel(tabs))
    .toContainText('// UserRole user.yaml');
});

test('shows the stress test on the Comparisons page', async ({ page }) => {
  await page.goto('/overview/comparisons');

  const article = page.getByRole('article');
  const summary = article.getByRole('table').filter({
    has: page.getByRole('columnheader', { name: 'Time', exact: true }),
  });
  const timedRows = summary.getByRole('row').filter({ hasText: /\d\.\d s/ });

  await expect(summary.getByRole('columnheader')).toHaveText(['Tool', 'Time', 'Result']);
  await expect(timedRows).toHaveText([
    /^Kubb/,
    /^openapi-typescript/,
    /^Hey API/,
    /^Orval/,
    /^OpenAPI Generator/,
    /^Codegena/,
  ]);
  await expect(article.getByRole('link', { name: 'GitHub REST API' })).toHaveAttribute(
    'href', /oas3-api-github-com\.json$/,
  );

  await article.getByRole('link', { name: 'here is why', exact: true }).click();
  await expect(article.getByRole('heading', {
    level: 3, name: /^Why is Codegena slower than others\?/,
  })).toBeInViewport();
});

test('opens an API feature from the table on the Comparisons page', async ({ page }) => {
  await page.goto('/overview/comparisons');

  const article = page.getByRole('article');
  const summary = article.getByRole('table').filter({
    has: page.getByRole('link', { name: 'Dependency graph', exact: true }),
  });

  await expect(summary.getByRole('link')).toHaveText([
    'JSON and JSONC syntax error details',
    'Source-aware result for JSON',
    'Source-aware result for YAML',
    'External schemas and specifications',
    'External $ref in the CLI by default',
    'Result as an AST, not just text',
    'One parsed schema for several languages',
    'Custom file paths',
    'Plugins that work with the result',
    'Plugins that add files',
    'Dependency graph',
    'Search out of the box',
    'Runs in the browser',
  ]);
  await expect(summary.getByRole('img', { name: /support/i })).toHaveCount(104);

  await summary.getByRole('link', { name: 'Dependency graph' }).click();
  await expect(page).toHaveURL(/#dependency-graph$/);
  await expect(
    article.getByRole('heading', { level: 3, name: /^Dependency graph/ }),
  ).toBeInViewport();
});

test('introduces the author on the About page', async ({ page }) => {
  await page.goto('/about');

  const article = page.getByRole('article');
  const portrait = article.getByRole('img', { name: 'Portrait of Alexander Koshevoy' });

  await portrait.scrollIntoViewIfNeeded();
  await expect(portrait).toBeVisible();
  await expect.poll(() => portrait.evaluate((element: HTMLImageElement) => (
    element.naturalWidth
  ))).toBeGreaterThan(0);

  await article.getByRole('link', { name: 'Contribute to the Codegena' }).click();
  await expect(page).toHaveURL('/guide/extend-and-contributing/contribute');
});

test('preserves indentation in each Why article code example', async ({ page }) => {
  await page.goto('/overview/why');

  const tabs = page.getByRole('tablist', { name: 'Generated TypeScript examples' });
  const example = page.getByRole('tabpanel');
  const code = example.getByRole('region', { name: 'typescript code example' });

  const firstExample = tabs.getByRole('tab', {
    name: 'Cross-referenced top-level types',
  });

  await expect(firstExample).toHaveAttribute('aria-selected', 'true');
  await expect(example).toContainText('first-level.ts');
  await expect(code).toContainText('export interface FirstLevel');
  await expect(code).toContainText(/^ {2}relatedItem\?:/m, { useInnerText: true });

  await firstExample.press('ArrowRight');
  await expect(example).toContainText('inline-object-composition-patterns.ts');
  await expect(code).toContainText('export type InlineObjectCompositionPatterns');
  await expect(code).toContainText(/^ {2}string,/m, { useInnerText: true });

  await tabs.getByRole('tab', { name: 'Patterned strings' }).click();
  await expect(example).toContainText('activity/api-request.ts');
  await expect(code).toContainText('export interface ApiRequest');
  await expect(code).toContainText(/^ {4}id\?:/m, { useInnerText: true });

  const demo = page.getByRole('img', { name: /^Playground demo showing a search/ });

  await demo.scrollIntoViewIfNeeded();
  await expect(demo).toBeVisible();
  await expect.poll(() => demo.evaluate((element: HTMLImageElement) => (
    element.naturalWidth
  ))).toBeGreaterThan(0);
});

test('opens each Why article illustration in fullscreen', async ({ page }) => {
  await page.goto('/overview/why');

  const article = page.getByRole('article');

  const structure = page.getByRole('button', {
    name: /^Open in fullscreen: Playground showing generated files/,
  });

  const navigation = article.getByRole('button', {
    name: /^Open in fullscreen: Playground demo showing a search/,
  });

  const structureCaption = article.getByRole('figure')
    .filter({ has: structure })
    .locator('figcaption');
  const caption = await structureCaption.innerText();

  await structure.click();

  const structureDialog = page.getByRole('dialog', { name: 'Playground structure' });

  const structureImage = structureDialog.getByRole('img');

  await expect(structureImage).toBeVisible();
  await expect(structureImage).not.toHaveCSS('border-radius', '0px');
  await expect(structureDialog.locator('figcaption')).toHaveText(caption);
  await page.keyboard.press('Escape');
  await expect(structureDialog).toBeHidden();
  await expect(structure).toBeFocused();

  await navigation.click();

  const navigationDialog = page.getByRole('dialog', { name: 'Playground navigation' });
  const demo = navigationDialog.getByRole('img', {
    name: /^Playground demo showing a search/,
  });

  await expect(demo).toBeVisible();
  await expect.poll(() => demo.evaluate((element: HTMLImageElement) => (
    element.naturalWidth
  ))).toBeGreaterThan(0);
  await navigationDialog.getByRole('button', {
    name: 'Close Playground navigation fullscreen',
  }).click();
  await expect(navigationDialog).toBeHidden();
  await expect(navigation).toBeFocused();
});

test('opens a bookmarked article with its query and section intact', async ({ page }) => {
  await page.goto('/overview/core-features?from=bookmark#feature-map');

  await expect(page).toHaveURL('/core-features/overview?from=bookmark#feature-map');
  await expect(page.getByRole('heading', { name: 'Feature map', level: 2 }))
    .toBeInViewport();
});

test('keeps the query before a moved CLI section', async ({ page }) => {
  await page.goto('/core-features/cli/convert?tag=a&tag=b');

  await expect(page).toHaveURL('/guide/cli?tag=a&tag=b#generate-types');
  await expect(page.getByRole('heading', { name: 'Generate types', level: 2 }))
    .toBeInViewport();
});

test('opens the docs home and follows its Get started link', async ({ page }) => {
  await page.goto('/');

  const article = page.getByRole('article');
  const breadcrumbs = article.getByRole('navigation', { name: 'Breadcrumbs' });
  const home = breadcrumbs.getByRole('link', { name: 'Home', exact: true });

  await expect(article.getByRole('heading', {
    level: 1, name: 'Codegena Documentation', exact: true,
  })).toBeVisible();
  await expect(breadcrumbs).toBeHidden();
  await article.getByRole('link', { name: /^Get started/ }).click();
  await expect(page).toHaveURL('/guide/get-started');
  await expect(article.getByRole('heading', {
    level: 1, name: 'Get started', exact: true,
  })).toBeVisible();
  await expect(home).toHaveText('Home');
  await home.click();
  await expect(page).toHaveURL('/');
});

test('highlights Comparisons on the docs home', async ({ page }) => {
  await page.goto('/');

  const article = page.getByRole('article');
  const card = article.getByRole('link', { name: /^Comparisons/ });
  const faq = article.getByRole('link', { name: /^FAQ/ });

  await expect(card).toHaveCSS('background-image', /^linear-gradient/);
  await expect(card).not.toHaveCSS('animation-name', 'none');
  await expect(card).toHaveCSS('border-color', 'rgba(0, 0, 0, 0)');
  await expect(faq).toHaveCSS('background-image', 'none');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(card).toHaveCSS('background-image', /^linear-gradient/);
  await expect(card).toHaveCSS('animation-name', 'none');
});

test('lists every plugin by category on the Plugins overview', async ({ page }) => {
  await page.goto('/guide/plugins/overview');

  const article = page.getByRole('article');
  const cards = article.locator('a[href^="/guide/plugins/"].MuiButton-root');

  await expect(article.locator('.theme-doc-markdown').getByRole('heading', {
    level: 2,
  })).toHaveText([
    /^Concerns/, /^Current status/, /^Validators/, /^HTTP Clients/, /^Other/,
  ]);
  await expect(cards).toHaveText([
    /^AJV validators plugin/,
    /^ZodProbably never/,
    /^TanstackQuerySoon/,
    /^KySoon/,
    /^UndiciSoon/,
    /^AxiosSoon/,
    /^Mocks extractorSoon/,
    /^Hono proxyUnder consideration/,
    /^NXSoon/,
  ]);

  await cards.first().click();
  await expect(page).toHaveURL('/guide/plugins/ajv-validators');
  await expect(article.getByRole('heading', {
    name: 'AJV precompiled validators plugin',
    level: 1,
  })).toBeVisible();
});

test('opens an old Get started section bookmark from the docs root', async ({ page }) => {
  await page.goto('/?from=bookmark#generate-typescript');

  await expect(page).toHaveURL('/guide/get-started?from=bookmark#generate-typescript');
  await expect(page.getByRole('paragraph').filter({
    hasText: 'Convert a specification to TypeScript.',
  })).toBeInViewport();
});

test('follows previous and next article links across categories', async ({ page }) => {
  await page.goto('/guide/typescript-library/learn-the-api');

  const pages = page.getByRole('navigation', { name: 'Docs pages' });

  await pages.getByRole('link', {
    name: 'Previous: UI Playground Integrate into your web app',
    exact: true,
  }).click();
  await expect(page).toHaveURL('/guide/ui-playground/integrate-into-your-web-app');
  await expect(page.getByRole('heading', {
    name: 'Integrate into your web app',
    level: 1,
  })).toBeVisible();
  await expect.poll(async () => page.evaluate(() => {
    const { clientWidth, scrollWidth } = document.documentElement;

    return scrollWidth - clientWidth;
  })).toBe(0);
  await pages.getByRole('link', {
    name: 'Next: TypeScript library Learn the API',
    exact: true,
  }).click();
  await expect(page).toHaveURL('/guide/typescript-library/learn-the-api');
  await pages.getByRole('link', {
    name: 'Next: TypeScript library Practical cases',
    exact: true,
  }).click();
  await expect(page).toHaveURL('/guide/typescript-library/practical-cases');
  await pages.getByRole('link', {
    name: 'Next: Extend and contribute Create own plugin',
    exact: true,
  }).click();
  await expect(page).toHaveURL('/guide/extend-and-contributing/create-own-plugin');
  await expect(page.getByRole('heading', { name: 'Create own plugin', level: 1 }))
    .toBeVisible();
});

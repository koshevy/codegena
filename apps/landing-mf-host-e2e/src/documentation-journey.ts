import type { Locator, Page } from '@playwright/test';

export async function measureSidebarExpansionOverlap(button: Locator): Promise<number> {
  const measurement = await button.evaluateHandle((toggle) => {
    const category = toggle.closest('li');
    const section = category?.parentElement;
    const lastItem = section?.lastElementChild;
    const nextSection = section?.parentElement?.nextElementSibling;

    if (!category || !lastItem || !nextSection) {
      throw new Error('Expected a sidebar category with a following section.');
    }

    const overlap = new Promise<number>((resolve) => {
      toggle.addEventListener('click', () => {
        let maximumOverlap = 0;

        const sample = (): void => {
          const bottom = lastItem.getBoundingClientRect().bottom;
          const top = nextSection.getBoundingClientRect().top;

          maximumOverlap = Math.max(maximumOverlap, bottom - top);

          const submenu = category.querySelector<HTMLUListElement>(':scope > ul');

          if (submenu?.style.height === 'auto') {
            resolve(maximumOverlap);
          }
          else {
            requestAnimationFrame(sample);
          }
        };

        requestAnimationFrame(sample);
      }, { once: true });
    });

    return { overlap };
  });

  try {
    await button.click();

    return await measurement.evaluate(({ overlap }) => overlap);
  }
  finally {
    await measurement.dispose();
  }
}

export async function openDocumentationNavigation(
  page: Page,
  isMobile: boolean,
  hasArticleSidebar = true,
): Promise<void> {
  if (!isMobile) {
    return;
  }

  await page.getByRole('navigation', { name: 'Main', exact: true })
    .getByRole('button', { name: 'Toggle navigation bar' }).click();

  const primaryMenu = page.getByRole('button', { name: '← Back to main menu' });

  if (hasArticleSidebar) {
    await primaryMenu.click();
  }
}

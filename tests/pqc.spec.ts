import { test, expect } from '@playwright/test';
import { goto } from './helpers';

const PQC_CARD_COUNT = 4;
const PQC_SECTION_ID = 'pqc';

test.describe('Post-Quantum Cryptography section', () => {
  test('sits after Research and before Mobile Security on the homepage', async ({ page }) => {
    await goto(page, '/');
    const ids = await page.locator('main section[id]').evaluateAll((els) => els.map((el) => el.id));
    const i = ids.indexOf(PQC_SECTION_ID);
    expect(i, 'pqc section must be on the homepage').toBeGreaterThan(-1);
    expect(ids[i - 1]).toBe('research');
    expect(ids[i + 1]).toBe('mobile-security');
  });

  test('renders one card per PQC area', async ({ page }) => {
    await goto(page, '/');
    const cards = page.locator(`#${PQC_SECTION_ID} a[href^="/blog/"]`);
    await expect(cards).toHaveCount(PQC_CARD_COUNT);
  });

  test('every card link resolves to a 200 page without redirect', async ({ page }) => {
    await goto(page, '/');
    const hrefs = await page
      .locator(`#${PQC_SECTION_ID} a[href^="/blog/"]`)
      .evaluateAll((els) => els.map((el) => el.getAttribute('href') ?? ''));
    expect(hrefs.length).toBe(PQC_CARD_COUNT);
    for (const href of hrefs) {
      const response = await page.request.get(href, { maxRedirects: 0 });
      expect(response.status(), `${href} must return 200 directly`).toBe(200);
    }
  });

  test('card links use trailing slashes', async ({ page }) => {
    await goto(page, '/');
    const hrefs = await page
      .locator(`#${PQC_SECTION_ID} a[href^="/blog/"]`)
      .evaluateAll((els) => els.map((el) => el.getAttribute('href') ?? ''));
    for (const href of hrefs) {
      expect(href.endsWith('/'), `${href} must end with a slash`).toBe(true);
    }
  });
});

test.describe('Homepage structured data for PQC positioning', () => {
  test('Person knowsAbout includes the PQC migration topics', async ({ page }) => {
    await goto(page, '/');
    const scripts = await page.locator('script[type="application/ld+json"]').allTextContents();
    const profile = scripts.map((s) => JSON.parse(s)).find((d) => d['@type'] === 'ProfilePage');
    expect(profile, 'ProfilePage JSON-LD must exist').toBeTruthy();
    const knows: string[] = profile.mainEntity.knowsAbout;
    expect(knows).toContain('Post-Quantum Cryptography Migration');
    expect(knows).toContain('Cryptographic Agility');
  });

  test('unverified payment-cryptography credential is absent', async ({ page }) => {
    await goto(page, '/');
    const scripts = await page.locator('script[type="application/ld+json"]').allTextContents();
    const profile = scripts.map((s) => JSON.parse(s)).find((d) => d['@type'] === 'ProfilePage');
    const names: string[] = (profile.mainEntity.hasCredential ?? []).map(
      (c: { name: string }) => c.name,
    );
    expect(names).not.toContain('Certified Payment Cryptography Specialist');
  });
});

test.describe('Homepage positioning copy', () => {
  test('hero shows the PQC Migration control domain', async ({ page }) => {
    await goto(page, '/');
    await expect(page.getByText('PQC Migration', { exact: true }).first()).toBeVisible();
  });

  test('visible copy does not use the word "expert"', async ({ page }) => {
    await goto(page, '/');
    const text = await page.locator('body').innerText();
    expect(text).not.toMatch(/\bexpert\b/i);
  });
});

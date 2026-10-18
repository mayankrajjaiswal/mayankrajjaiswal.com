import { test, expect } from '@playwright/test';
import { goto } from './helpers';

const MOBILE_CASE_STUDIES = ['ezio-mobile-sdk-security', 'knox-firmware-upgrade-security'] as const;

test.describe('Mobile Security section', () => {
  test('renders with four area cards and the defence-layer strip', async ({ page }) => {
    await goto(page, '/');
    const section = page.locator('#mobile-security');
    await expect(section).toHaveCount(1);
    await expect(section.locator('article')).toHaveCount(4);
    await expect(section.locator('ol > li')).toHaveCount(5);
  });

  test('section sits between Research and the Security Simulator', async ({ page }) => {
    await goto(page, '/');
    const ids = await page.locator('main section[id]').evaluateAll((els) => els.map((el) => el.id));
    const i = ids.indexOf('mobile-security');
    expect(i, 'mobile-security must be on the homepage').toBeGreaterThan(-1);
    expect(ids[i - 1]).toBe('research');
    expect(ids[i + 1]).toBe('simulator');
  });

  test('nav links to the section', async ({ page }) => {
    await goto(page, '/');
    const link = page.locator('header a[data-nav-link][href="/#mobile-security"]');
    await expect(link).toHaveCount(1);
    await expect(link).toHaveText('Mobile');
  });

  test('mobile drawer also links to the section', async ({ page }) => {
    await goto(page, '/');
    await expect(page.locator('a[data-drawer-link][href="/#mobile-security"]')).toHaveCount(1);
  });

  test('each mobile case-study card link resolves', async ({ page, request }) => {
    await goto(page, '/');
    const hrefs = await page.locator('#mobile-security a[href^="/projects/"]').evaluateAll((els) =>
      els.map((el) => el.getAttribute('href'))
    );
    expect(hrefs.length).toBe(MOBILE_CASE_STUDIES.length);
    for (const href of hrefs) {
      const res = await request.get(href!);
      expect(res.status(), `${href} should resolve`).toBe(200);
    }
  });

  test('defence-layer strip is numbered in order', async ({ page }) => {
    await goto(page, '/');
    const labels = await page.locator('#mobile-security ol > li > span:first-child').allTextContents();
    expect(labels).toEqual(['Layer 1', 'Layer 2', 'Layer 3', 'Layer 4', 'Layer 5']);
  });
});

test.describe('Mobile case studies', () => {
  for (const slug of MOBILE_CASE_STUDIES) {
    test(`/projects/${slug}/ has the full case-study structure`, async ({ page }) => {
      await goto(page, `/projects/${slug}/`);
      await expect(page.locator('h1')).toHaveCount(1);
      const headings = await page.locator('article h2').allTextContents();
      for (const required of ['The Problem', 'Constraints', 'Approach', 'Outcome', 'Technologies']) {
        expect(headings, `${slug} is missing "${required}"`).toContain(required);
      }
    });
  }
});

test.describe('Mobile security blog posts', () => {
  for (const slug of ['rasp-for-mobile-sdks', 'firmware-upgrade-trust-on-android']) {
    test(`/blog/${slug}/ renders with exactly one h1, the layout title`, async ({ page }) => {
      await goto(page, `/blog/${slug}/`);
      // The layout's own <h1> sits inside <article>, so count the page total instead.
      // One h1 means the MDX body did not restate the title.
      const h1s = await page.locator('h1').allTextContents();
      expect(h1s, `/blog/${slug}/ should have exactly one h1`).toHaveLength(1);
    });
  }
});

test.describe('Mobile security schema', () => {
  test('Person knowsAbout includes mobile topics', async ({ page }) => {
    await goto(page, '/');
    const raw = await page.locator('script[type="application/ld+json"]').allTextContents();
    const data = raw.map((t) => JSON.parse(t)).find((d) => d['@type'] === 'ProfilePage');
    const knows: string[] = data.mainEntity.knowsAbout;
    expect(knows).toContain('Mobile Security');
    expect(knows).toContain('Runtime Application Self-Protection (RASP)');
  });
});

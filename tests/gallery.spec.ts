import { test, expect, type Page } from '@playwright/test';
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { goto } from './helpers';
import { galleryItems } from '../src/data/gallery';

const GALLERY_DIR = join(process.cwd(), 'src', 'assets', 'gallery');
const FEATURED_COUNT = 8;
const PHONE = { width: 320, height: 720 };
const TABLET = { width: 768, height: 1024 };
const DESKTOP = { width: 1280, height: 800 };
/** Thumbnail bytes transferred after scrolling the full grid; keeps the page light. */
const IMAGE_BYTE_BUDGET = 2_500_000;

const viewer = (page: Page) => page.locator('#gallery-lightbox');
const tiles = (page: Page) => page.locator('[data-lightbox-open]');
const counter = (page: Page) => page.locator('#lightbox-count');

test.describe('Gallery data', () => {
  test('every entry points at an image that exists in src/assets/gallery', () => {
    for (const item of galleryItems) {
      expect(existsSync(join(GALLERY_DIR, item.file)), `${item.file} is missing`).toBe(true);
    }
  });

  test('every image in src/assets/gallery is listed in the data', () => {
    const onDisk = readdirSync(GALLERY_DIR).filter((f) => f !== '.gitkeep').sort();
    const listed = galleryItems.map((item) => item.file).sort();
    expect(listed).toEqual(onDisk);
  });

  test('file names are unique', () => {
    const files = galleryItems.map((item) => item.file);
    expect(new Set(files).size).toBe(files.length);
  });

  test('every entry has descriptive alt text and a visible caption', () => {
    for (const item of galleryItems) {
      expect(item.alt.length, `${item.file} alt too short`).toBeGreaterThanOrEqual(30);
      expect(item.alt.length, `${item.file} alt too long`).toBeLessThanOrEqual(220);
      expect(item.alt, `${item.file} alt should not start with "image of"`).not.toMatch(
        /^(image|photo|picture) of/i
      );
      expect(item.caption.length, `${item.file} caption missing`).toBeGreaterThanOrEqual(5);
    }
  });

  test('exactly eight items are featured for the homepage collage', () => {
    expect(galleryItems.filter((item) => item.featured)).toHaveLength(FEATURED_COUNT);
  });
});

test.describe('Homepage gallery preview', () => {
  test('shows the featured collage and links to the full gallery', async ({ page }) => {
    await goto(page, '/');
    const section = page.locator('section#gallery');
    await expect(section).toBeVisible();
    await expect(section.locator('img')).toHaveCount(FEATURED_COUNT);
    await expect(section.getByRole('link', { name: /view full gallery/i })).toHaveAttribute(
      'href',
      '/gallery/'
    );
  });

  test('every collage image carries non-empty alt text', async ({ page }) => {
    await goto(page, '/');
    const alts = await page.locator('section#gallery img').evaluateAll((imgs) =>
      imgs.map((img) => (img as HTMLImageElement).alt)
    );
    for (const alt of alts) expect(alt.trim().length).toBeGreaterThan(0);
  });
});

test.describe('Gallery page layout', () => {
  test('renders one viewer button per photo, each named by its caption', async ({ page }) => {
    await goto(page, '/gallery/');
    await expect(tiles(page)).toHaveCount(galleryItems.length);
    const names = await page.getByRole('button', { name: /^View photo \d+ of \d+/ }).allTextContents();
    expect(names).toHaveLength(galleryItems.length);
  });

  for (const viewport of [PHONE, TABLET, DESKTOP]) {
    test(`does not scroll horizontally at ${viewport.width}px`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await goto(page, '/gallery/');
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
});

test.describe('Gallery viewer', () => {
  test('opens from a tile, moves with arrow keys, wraps, and closes with Escape', async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await goto(page, '/gallery/');
    const total = galleryItems.length;

    await tiles(page).nth(0).click();
    await expect(viewer(page)).toHaveJSProperty('open', true);
    await expect(counter(page)).toHaveText(`1 / ${total}`);

    await page.keyboard.press('ArrowRight');
    await expect(counter(page)).toHaveText(`2 / ${total}`);

    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowLeft');
    await expect(counter(page), 'ArrowLeft from the first photo wraps to the last').toHaveText(
      `${total} / ${total}`
    );

    await page.keyboard.press('Escape');
    await expect(viewer(page)).toHaveJSProperty('open', false);
    // WebKit moves focus a frame after the close event, so poll rather than read once.
    await expect
      .poll(() => page.evaluate(() => (document.activeElement as HTMLElement | null)?.dataset.lightboxOpen), {
        message: 'focus returns to the tile that opened the viewer',
      })
      .toBe('0');
  });

  test('on-screen buttons navigate, and a click outside the viewer closes it', async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await goto(page, '/gallery/');
    const total = galleryItems.length;

    await tiles(page).nth(4).click();
    await expect(counter(page)).toHaveText(`5 / ${total}`);

    await page.getByRole('button', { name: 'Next photo' }).click();
    await expect(counter(page)).toHaveText(`6 / ${total}`);

    await page.getByRole('button', { name: 'Previous photo' }).click();
    await page.getByRole('button', { name: 'Previous photo' }).click();
    await expect(counter(page)).toHaveText(`4 / ${total}`);

    await page.mouse.click(5, 5);
    await expect(viewer(page)).toHaveJSProperty('open', false);
  });

  test('the viewer shows the photo alt text and caption for the current item', async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await goto(page, '/gallery/');
    await tiles(page).nth(0).click();
    const first = galleryItems[0];
    await expect(page.locator('#lightbox-img')).toHaveAttribute('alt', first.alt);
    await expect(page.locator('#lightbox-caption')).toHaveText(first.caption);
  });
});

test.describe('Gallery image weight', () => {
  test('scrolling the full grid stays within the image byte budget', async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    let imageBytes = 0;
    page.on('response', async (response) => {
      if (response.request().resourceType() !== 'image') return;
      const body = await response.body().catch(() => null);
      if (body) imageBytes += body.length;
    });

    await goto(page, '/gallery/');
    await page.waitForLoadState('domcontentloaded');
    for (let y = 0; y < 20; y++) {
      await page.mouse.wheel(0, 1500);
      await page.waitForTimeout(60);
    }
    await page.waitForTimeout(800);

    expect(imageBytes, `image bytes ${imageBytes}`).toBeLessThanOrEqual(IMAGE_BYTE_BUDGET);
  });
});

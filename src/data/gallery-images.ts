import type { ImageMetadata } from 'astro';
import { galleryItems, type GalleryItem } from './gallery';

/**
 * Build-time image registry. Vite resolves every file in src/assets/gallery
 * to optimisable metadata, so only images imported this way are processed by
 * astro:assets. Keyed by filename.
 */
const modules = import.meta.glob<{ default: ImageMetadata }>(
  '../assets/gallery/*.{jpg,jpeg,png}',
  { eager: true }
);

const imagesByFile = new Map<string, ImageMetadata>(
  Object.entries(modules).map(([path, mod]) => [path.split('/').pop() ?? path, mod.default])
);

/** Resolves a gallery entry's file to its image. Throws at build time if it is missing. */
export function galleryImage(item: GalleryItem | string): ImageMetadata {
  const file = typeof item === 'string' ? item : item.file;
  const image = imagesByFile.get(file);
  if (!image) {
    throw new Error(`Gallery image not found in src/assets/gallery: ${file}`);
  }
  return image;
}

/** Items shown on the homepage collage, in data order. */
export const featuredGalleryItems = galleryItems.filter((item) => item.featured);

import { getImage } from 'astro:assets';
import type { ImageMetadata } from 'astro';
import { site } from './site';

/** The 1200 by 630 copy used for link previews and in the structured data. */
export const socialImage = async (src: ImageMetadata) =>
  new URL((await getImage({ src, width: 1200, height: 630, fit: 'cover', format: 'jpg', quality: 80 })).src, site.url).href;

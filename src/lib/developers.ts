import type { ImageMetadata } from 'astro';
import aldar from '@/assets/developers/aldar.png';
import baraka from '@/assets/developers/baraka.svg';
import dhb from '@/assets/developers/dhb.svg';
import nord from '@/assets/developers/nord.svg';
import ohana from '@/assets/developers/ohana.svg';
import reportage from '@/assets/developers/reportage.svg';
import taraf from '@/assets/developers/taraf.svg';

/**
 * Set to true once the names are confirmed. Until then the section shows in `npm run dev` only.
 */
export const developersConfirmed = false;

/**
 * Light logos for a dark background, each from the site in `source`. Without a logo the name is shown as text.
 * `height` in pixels evens out how large the marks look. Keep at least six developers, or the row has gaps.
 */
export const developers: { name: string; logo?: ImageMetadata; height?: number; source: string }[] = [
  { name: 'Ohana Development', logo: ohana, height: 46, source: 'https://www.ohana.ae' },
  { name: 'DHB Holding', logo: dhb, height: 40, source: 'https://dhbholding.com' },
  { name: 'Nord Development', logo: nord, height: 54, source: 'https://nord.ae' },
  { name: 'Taraf', logo: taraf, height: 24, source: 'https://www.tarafholding.com' },
  { name: 'Aldar', logo: aldar, height: 72, source: 'https://www.aldar.com' },
  { name: 'Reportage', logo: reportage, height: 23, source: 'https://reportagegroup.com' },
  { name: 'Baraka Development', logo: baraka, height: 74, source: 'https://www.barakadevelopment.ae' },
];

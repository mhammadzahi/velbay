import type { APIRoute } from 'astro';
import sharp from 'sharp';
import { readFile } from 'node:fs/promises';
import { file } from '@/lib/resources';

/** PNG icons drawn from public/favicon.svg, so there is one icon to edit. */
export const getStaticPaths = () => [['icon', 512], ['apple-touch-icon', 180], ['apple-icon', 180]].map(([icon, size]) => ({ params: { icon }, props: { size } }));
export const GET: APIRoute = async ({ props }) => {
  const svg = await readFile('public/favicon.svg');
  return file(await sharp(svg, { density: 72 * (props.size / 64) }).resize(props.size).png().toBuffer(), 'image/png');
};

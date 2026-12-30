import sharp from 'sharp';
import { readFile } from 'node:fs/promises';
import { file } from '@/lib/resources';

/** One 32px PNG in an ICO container, for browsers and crawlers that ask for /favicon.ico. */
export const GET = async () => {
  const png = await sharp(await readFile('public/favicon.svg')).resize(32).png().toBuffer();
  const head = Buffer.alloc(22);
  head.writeUInt16LE(1, 2); // type: icon
  head.writeUInt16LE(1, 4); // one image
  head.writeUInt8(32, 6);
  head.writeUInt8(32, 7);
  head.writeUInt16LE(1, 10); // colour planes
  head.writeUInt16LE(32, 12); // bits per pixel
  head.writeUInt32LE(png.length, 14);
  head.writeUInt32LE(22, 18);
  return file(Buffer.concat([head, png]), 'image/x-icon');
};

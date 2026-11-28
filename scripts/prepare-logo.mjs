// Builds the website logos from the untouched original:
// crops the artwork and removes its ivory backdrop (see images/logo-cutout.mjs) so the header and
// footer logos are transparent. The social image and favicons keep a solid background.
import sharp from 'sharp';
import { mkdir, writeFile } from 'node:fs/promises';
import { cutoutLogo } from './images/logo-cutout.mjs';

const SOURCE = 'source-files/brand/jss-elite-group-logo-original.jpg';
const BRAND = 'public/assets/brand';
const BG = '#f7f0e6';
const crop = { left: 70, top: 62, width: 1470, height: 660 };
// Areas in crop coordinates whose enclosed light pockets must stay opaque: the car body and the chauffeur's shirt.
const KEEP = [{ x0: 930, x1: 1445, y0: 270, y1: 480 }, { x0: 990, x1: 1290, y0: 40, y1: 340 }];
// Decorative corner wedges of the original artwork that fall inside the crop.
const WEDGES = [[0, 0, 170, 0, 0, 120], [crop.width, crop.height, crop.width - 150, crop.height, crop.width, crop.height - 120]];

const transparent = await cutoutLogo(SOURCE, crop, KEEP, WEDGES);
const { width: logoWidth, height: logoHeight } = await sharp(transparent).metadata();
await mkdir(BRAND, { recursive: true });
await sharp(transparent).resize({ width: 400 }).webp({ quality: 76, alphaQuality: 70, effort: 6 }).toFile(`${BRAND}/jss-elite-group-logo-400.webp`);
await sharp(transparent).resize({ width: 1040 }).webp({ quality: 76, alphaQuality: 70, effort: 6 }).toFile(`${BRAND}/jss-elite-group-logo-1040.webp`);
console.log(`Transparent logo ${logoWidth}×${logoHeight} (use this ratio for <img> width/height).`);
await sharp(SOURCE).resize({ width: 600 }).webp({ quality: 90 }).toFile(`${BRAND}/jss-elite-group-logo.webp`);
await sharp(SOURCE).resize(1200, 630, { fit: 'contain', background: BG }).jpeg({ quality: 88 }).toFile(`${BRAND}/jss-elite-group-social.jpg`);

// Keep the JSS lettering at icon sizes using a crop of the approved artwork.
const iconCrop = await sharp(SOURCE).extract({ left: 262, top: 150, width: 780, height: 325 }).toBuffer();
// Padded so the lettering never touches the edge of the square icon (solid ivory background).
const ICON_PADDING = 0.1;
const ICON_BG = '#f9f2e7'; // matches the artwork's own background behind the lettering
const square = size => {
  const inner = Math.round(size * (1 - 2 * ICON_PADDING));
  return sharp(iconCrop).resize(inner, inner, { fit: 'contain', background: ICON_BG }).flatten({ background: ICON_BG })
    .extend({ top: Math.floor((size - inner) / 2), bottom: Math.ceil((size - inner) / 2), left: Math.floor((size - inner) / 2), right: Math.ceil((size - inner) / 2), background: ICON_BG });
};
for (const size of [48, 96, 192, 512]) {
  await square(size).png({ compressionLevel: 9, palette: size >= 192 }).toFile(`public/favicon-${size}x${size}.png`);
}
await square(180).png({ compressionLevel: 9, palette: true }).toFile('public/apple-touch-icon.png');
const svgImage = await square(192).jpeg({ quality: 90 }).toBuffer();
await writeFile('public/favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 192"><image width="192" height="192" href="data:image/jpeg;base64,${svgImage.toString('base64')}"/></svg>\n`);

const sizes = [16, 32, 48];
const images = await Promise.all(sizes.map(size => square(size).png().toBuffer()));
const directory = Buffer.alloc(6 + 16 * images.length);
directory.writeUInt16LE(1, 2);
directory.writeUInt16LE(images.length, 4);
let imageOffset = directory.length;
for (const [index, bytes] of images.entries()) {
  const entry = 6 + index * 16;
  directory[entry] = directory[entry + 1] = sizes[index];
  directory.writeUInt16LE(1, entry + 4);
  directory.writeUInt16LE(32, entry + 6);
  directory.writeUInt32LE(bytes.length, entry + 8);
  directory.writeUInt32LE(imageOffset, entry + 12);
  imageOffset += bytes.length;
}
await writeFile('public/favicon.ico', Buffer.concat([directory, ...images]));
console.log('Prepared brand logos, social preview and favicon set.');

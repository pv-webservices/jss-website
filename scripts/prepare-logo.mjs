// Builds a header-friendly logo from the untouched original:
// crops the artwork and paints out the decorative corner wedges so it sits on the ivory header.
import sharp from 'sharp';
import { mkdir, writeFile } from 'node:fs/promises';

const SOURCE = 'assets/brand/jss-elite-group-logo-original.jpg';
const BRAND = 'public/assets/brand';
const BG = '#f7f0e6';
const crop = { left: 70, top: 62, width: 1470, height: 660 };

const cornerMask = Buffer.from(`<svg width="${crop.width}" height="${crop.height}" xmlns="http://www.w3.org/2000/svg">
  <polygon points="0,0 170,0 0,120" fill="${BG}"/>
  <polygon points="${crop.width},${crop.height} ${crop.width - 150},${crop.height} ${crop.width},${crop.height - 120}" fill="${BG}"/>
</svg>`);

const cleaned = await sharp(SOURCE).extract(crop).composite([{ input: cornerMask }]).toBuffer();
await mkdir(BRAND, { recursive: true });
await sharp(cleaned).resize({ width: 520 }).webp({ quality: 90 }).toFile(`${BRAND}/jss-elite-group-logo-520.webp`);
await sharp(cleaned).resize({ width: 1040 }).webp({ quality: 88 }).toFile(`${BRAND}/jss-elite-group-logo-1040.webp`);
await sharp(SOURCE).resize({ width: 600 }).webp({ quality: 90 }).toFile(`${BRAND}/jss-elite-group-logo.webp`);
await sharp(SOURCE).resize(1200, 630, { fit: 'contain', background: BG }).jpeg({ quality: 88 }).toFile(`${BRAND}/jss-elite-group-social.jpg`);

// Keep the JSS lettering at icon sizes using a crop of the approved artwork.
const iconCrop = await sharp(SOURCE).extract({ left: 248, top: 144, width: 794, height: 348 }).toBuffer();
const square = size => sharp(iconCrop).resize(size, size, { fit: 'contain', background: BG });
for (const size of [48, 96, 192, 512]) {
  await square(size).png().toFile(`public/favicon-${size}x${size}.png`);
}
await square(180).png().toFile('public/apple-touch-icon.png');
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

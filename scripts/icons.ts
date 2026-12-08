import fs from 'node:fs';
import path from 'node:path';
import { Resvg } from '@resvg/resvg-js';

const root = path.resolve(import.meta.dirname, '..');
const publicDir = path.join(root, 'public');
const svg = fs.readFileSync(path.join(publicDir, 'favicon.svg'), 'utf8');

function renderPng(size: number): Buffer {
  return new Resvg(svg, { fitTo: { mode: 'width', value: size } }).render().asPng();
}

/**
 * Packs PNG images into an ICO container. PNG-compressed ICO entries are
 * supported by every browser Google uses, and keep the file small.
 */
function buildIco(entries: readonly { size: number; data: Buffer }[]): Buffer {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(entries.length, 4);

  const directory = Buffer.alloc(16 * entries.length);
  let offset = header.length + directory.length;

  entries.forEach((entry, index) => {
    const at = index * 16;
    directory.writeUInt8(entry.size >= 256 ? 0 : entry.size, at);
    directory.writeUInt8(entry.size >= 256 ? 0 : entry.size, at + 1);
    directory.writeUInt8(0, at + 2); // colour palette
    directory.writeUInt8(0, at + 3); // reserved
    directory.writeUInt16LE(1, at + 4); // colour planes
    directory.writeUInt16LE(32, at + 6); // bits per pixel
    directory.writeUInt32LE(entry.data.length, at + 8);
    directory.writeUInt32LE(offset, at + 12);
    offset += entry.data.length;
  });

  return Buffer.concat([header, directory, ...entries.map((entry) => entry.data)]);
}

const png = (size: number): Buffer => renderPng(size);

fs.writeFileSync(path.join(publicDir, 'favicon-16x16.png'), png(16));
fs.writeFileSync(path.join(publicDir, 'favicon-32x32.png'), png(32));
fs.writeFileSync(path.join(publicDir, 'favicon-48x48.png'), png(48));
fs.writeFileSync(path.join(publicDir, 'apple-touch-icon.png'), png(180));
fs.writeFileSync(path.join(publicDir, 'icon-192.png'), png(192));
fs.writeFileSync(path.join(publicDir, 'icon-512.png'), png(512));
fs.writeFileSync(
  path.join(publicDir, 'favicon.ico'),
  buildIco(
    [16, 32, 48].map((size) => ({ size, data: png(size) })),
  ),
);

console.log('wrote favicon.ico, favicon-16x16.png, favicon-32x32.png, favicon-48x48.png, apple-touch-icon.png, icon-192.png, icon-512.png');

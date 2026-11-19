import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const targetDir = path.resolve(__dirname, '..', 'public', 'models', 'coco-ssd');
fs.mkdirSync(targetDir, { recursive: true });

const baseUrl = 'https://storage.googleapis.com/tfjs-models/savedmodel/ssdlite_mobilenet_v2';
const files = [
  'model.json',
  'group1-shard1of5',
  'group1-shard2of5',
  'group1-shard3of5',
  'group1-shard4of5',
  'group1-shard5of5',
];

console.log('Downloading COCO-SSD lite_mobilenet_v2 model files to public/models/coco-ssd...');

for (const file of files) {
  const dest = path.join(targetDir, file);
  if (fs.existsSync(dest) && fs.statSync(dest).size > 0) {
    console.log(`Already exists: ${file}`);
    continue;
  }
  const url = `${baseUrl}/${file}`;
  console.log(`Fetching ${url}...`);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to fetch ${url}: ${res.statusText}`);
  const buf = await res.arrayBuffer();
  fs.writeFileSync(dest, Buffer.from(buf));
  console.log(`Saved ${file} (${buf.byteLength} bytes)`);
}

console.log('Model download complete!');

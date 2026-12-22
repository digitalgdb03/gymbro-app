// Genera assets/sounds/timer-done.wav: tres pitidos cortos (sonido propio, sin licencias de terceros).
// Uso: node scripts/generate-timer-sound.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const sampleRate = 22050;
const beeps = [
  { start: 0.0, duration: 0.18, freq: 880 },
  { start: 0.28, duration: 0.18, freq: 880 },
  { start: 0.56, duration: 0.4, freq: 1320 },
];
const total = 1.05;
const samples = Math.floor(sampleRate * total);
const data = Buffer.alloc(samples * 2);

for (let i = 0; i < samples; i++) {
  const t = i / sampleRate;
  let value = 0;
  for (const b of beeps) {
    const local = t - b.start;
    if (local >= 0 && local < b.duration) {
      const fade = Math.min(1, local / 0.01, (b.duration - local) / 0.03);
      value += Math.sin(2 * Math.PI * b.freq * local) * 0.6 * fade;
    }
  }
  data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, value)) * 32767), i * 2);
}

const header = Buffer.alloc(44);
header.write('RIFF', 0);
header.writeUInt32LE(36 + data.length, 4);
header.write('WAVE', 8);
header.write('fmt ', 12);
header.writeUInt32LE(16, 16);
header.writeUInt16LE(1, 20); // PCM
header.writeUInt16LE(1, 22); // mono
header.writeUInt32LE(sampleRate, 24);
header.writeUInt32LE(sampleRate * 2, 28);
header.writeUInt16LE(2, 32);
header.writeUInt16LE(16, 34);
header.write('data', 36);
header.writeUInt32LE(data.length, 40);

const out = join(root, 'assets', 'sounds', 'timer-done.wav');
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, Buffer.concat([header, data]));
console.log(`Sonido generado: ${out}`);

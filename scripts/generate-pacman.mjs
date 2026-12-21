import fs from 'node:fs';
import { PacmanRenderer, PlayerStyle } from 'pacman-contribution-graph';

const USERNAME = 'GabeSimanjuntak';
const TEXT = 'Gabbb.';

// Huruf pixel 7 baris (1 = kotak terisi)
const FONT = {
  G: ['01110', '10001', '10000', '10111', '10001', '10001', '01110'],
  a: ['00000', '00000', '01110', '00001', '01111', '10001', '01111'],
  b: ['10000', '10000', '11110', '10001', '10001', '10001', '11110'],
  '.': ['00', '00', '00', '00', '00', '11', '11'],
};

function textContributions() {
  const rows = [0, 1, 2, 3, 4, 5, 6].map((r) => [...TEXT].map((c) => FONT[c][r]).join('0'));
  const offset = Math.floor((53 - rows[0].length) / 2);
  const start = new Date();
  start.setUTCHours(0, 0, 0, 0);
  start.setUTCDate(start.getUTCDate() - start.getUTCDay() - 52 * 7);
  const data = {};
  rows.forEach((row, day) => {
    [...row].forEach((bit, x) => {
      if (bit !== '1') return;
      const date = new Date(start);
      date.setUTCDate(date.getUTCDate() + (x + offset) * 7 + day);
      data[date.toISOString().slice(0, 10)] = 5;
    });
  });
  return data;
}

// --asli: pakai data kontribusi GitHub (butuh GITHUB_TOKEN). Tanpa itu: tulisan TEXT.
const REAL = process.argv.includes('--asli');
if (REAL && !process.env.GITHUB_TOKEN) throw new Error('GITHUB_TOKEN belum diisi');

if (!REAL) {
  // Library meminta data lewat fetch, jadi kita balas dengan data huruf buatan sendiri
  const contributionDays = Object.entries(textContributions()).map(([date, contributionCount]) => ({
    date, contributionCount, contributionLevel: 'FOURTH_QUARTILE',
  }));
  globalThis.fetch = async () => ({
    ok: true,
    json: async () => ({ data: { user: { contributionsCollection: {
      contributionCalendar: { weeks: [{ contributionDays }] },
    } } } }),
  });
}

function generate(theme) {
  return new Promise((resolve, reject) => {
    let svg = '';
    const renderer = new PacmanRenderer({
      platform: 'github',
      username: USERNAME,
      gameTheme: theme,
      githubSettings: { accessToken: process.env.GITHUB_TOKEN || 'offline' },
      playerStyle: PlayerStyle.OPPORTUNISTIC,
      svgCallback: (result) => { svg = result; },
      gameOverCallback: () => resolve(svg),
      pointsIncreasedCallback: () => {},
    });
    renderer.start().catch(reject);
  });
}

fs.writeFileSync('pacman-contribution-graph.svg', await generate('github'));
fs.writeFileSync('pacman-contribution-graph-dark.svg', await generate('github-dark'));
console.log('Selesai: 2 file SVG dibuat.');

import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const files = process.argv.slice(2);
if (files.length !== 2) throw new Error('Expected PC and Android index.html paths.');
for (const file of files) {
  const html = readFileSync(file, 'utf8');
  const parts = html.match(/const WORLD_WIDTH = (\d+);/g) || [];
  if (parts.length !== 1 || parts[0] !== 'const WORLD_WIDTH = 4800;') {
    throw new Error(`${file}: world width was not updated exactly once.`);
  }
  for (const name of ['v69/', 'v70/', 'v71/client.js', 'v71/maps.js', 'v71/impact.js', 'v71/rewards.js', 'v71/online.js']) {
    if (!html.includes(name)) throw new Error(`${file}: missing ${name}`);
  }
  if (!html.includes('function findLandingPlatform') ||
      !html.includes('v28BasePlats') || !html.includes('v28PlatformOn')) {
    throw new Error(`${file}: original collision engine is missing.`);
  }
  const mapFile = path.join(path.dirname(file), 'v71', 'maps.js');
  if (!existsSync(mapFile) || !readFileSync(mapFile, 'utf8').includes('growWorld')) {
    throw new Error(`${file}: real map expansion is not installed.`);
  }
  const impactFile = path.join(path.dirname(file), 'v71', 'impact.js');
  if (!existsSync(impactFile) || !readFileSync(impactFile, 'utf8').includes('v71RecoveryDash')) {
    throw new Error(`${file}: recovery dashes / Rift Break effects are not installed.`);
  }
  if (!existsSync(path.join(path.dirname(file),'v71','rewards.js'))) {
    throw new Error(`${file}: V71 unlockable rewards are missing.`);
  }
  const onlineFile=path.join(path.dirname(file),'v71','online.js');
  if (!existsSync(onlineFile) || !readFileSync(onlineFile,'utf8').includes('AnimeRiftV71Online')) {
    throw new Error(`${file}: online free-for-all fighter engine is missing.`);
  }
  console.log(`OK ${file}: 4800m, collision engine, aerial recoveries, Rift Break and 2–5 player engine.`);
}

const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const output = path.join(root, 'file-catalog.js');
const excludedDirectories = new Set(['.git', '.wrangler', 'node_modules', 'operations', 'tools', 'tmp', 'templates']);
const allowedExtensions = new Set(['.html', '.gs']);

function walk(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    if (entry.name.startsWith('.') || excludedDirectories.has(entry.name)) return [];
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) return walk(fullPath);
    if (!allowedExtensions.has(path.extname(entry.name).toLowerCase())) return [];
    return [fullPath];
  });
}

function titleFor(file, relativePath) {
  if (path.extname(file).toLowerCase() !== '.html') return path.basename(file);
  const source = fs.readFileSync(file, 'utf8');
  const match = source.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  return match ? match[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim() : relativePath;
}

function classify(relativePath, title) {
  const text = `${relativePath} ${title}`.toLowerCase();
  const project = /senior|care|시니어|장기요양|돌봄/.test(text) ? '시니어케어' : /insurance-manager/.test(text) ? '인슈런스매니져' : '시그널';
  const purpose = /recruit|리쿠르|입사|채용|여행/.test(text) ? '리쿠르팅' : /개인|wise|insuclass|kojy|home/.test(text) ? '개인 홈페이지' : /guide|가이드|관리|directory/.test(text) ? '운영도구' : 'DB생성';
  const channel = /carrot|당근/.test(text) ? '당근' : /instagram|인스타/.test(text) ? '인스타그램' : /전단|flyer|elevator/.test(text) ? '전단' : /youtube|유튜브/.test(text) ? '유튜브' : '웹';
  return { project, purpose, channel };
}

const files = walk(root).map(file => {
  const relativePath = path.relative(root, file).split(path.sep).join('/');
  const title = titleFor(file, relativePath);
  const stat = fs.statSync(file);
  return { path: relativePath, title, size: stat.size, type: path.extname(file).toLowerCase() === '.html' ? 'HTML' : 'Apps Script', ...classify(relativePath, title) };
}).sort((a, b) => a.project.localeCompare(b.project, 'ko') || a.purpose.localeCompare(b.purpose, 'ko') || a.path.localeCompare(b.path, 'ko'));

fs.writeFileSync(output, `window.SIGNAL_FILE_CATALOG = ${JSON.stringify(files, null, 2)};\n`, 'utf8');
process.stdout.write(JSON.stringify({ generated: files.length, output: path.basename(output) }, null, 2) + '\n');

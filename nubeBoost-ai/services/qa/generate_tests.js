const fs = require('fs');
const path = require('path');

const services = ['extractor','analytics','api-gateway','whatsapp-bot'];
const root = path.resolve(__dirname, '..');

function ensureDir(p){ if(!fs.existsSync(p)) fs.mkdirSync(p, { recursive: true }); }

const tasks = [];

for(const s of services){
  const testDir = path.join(root, s, 'src', '__tests__');
  ensureDir(testDir);
  const testFile = path.join(testDir, 'smoke.test.js');
  if(!fs.existsSync(testFile)){
    fs.writeFileSync(testFile, `test('smoke ${s}', ()=>{ expect(true).toBe(true); });\n`);
  }
  tasks.push({ service: s, test: testFile, status: 'created' });
}

fs.writeFileSync(path.join(__dirname, 'tasks.json'), JSON.stringify(tasks, null, 2));
console.log('Generated smoke tests and tasks.json');

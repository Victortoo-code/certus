#!/usr/bin/env node
// Confere se os arquivos de vendor/ são idênticos aos pacotes oficiais do npm e avisa quando há versão mais nova.
// Uso: node scripts/verificar-vendor-npm.js   (precisa de acesso à internet; roda semanalmente no GitHub Actions)
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');

const vendor = path.join(__dirname, '..', 'vendor');
const sha = (arq) => crypto.createHash('sha256').update(fs.readFileSync(arq)).digest('hex');
const versoes = JSON.parse(fs.readFileSync(path.join(vendor, 'VERSIONS.json'), 'utf8'));
let falhas = 0;

for (const p of versoes) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'certus-'));
  try {
    const tgz = execFileSync('npm', ['pack', `${p.pacote}@${p.versao}`, '--silent'], { cwd: tmp, encoding: 'utf8' }).trim().split('\n').pop();
    execFileSync('tar', ['xzf', path.join(tmp, tgz), '-C', tmp]);
    for (const f of p.arquivos) {
      const igual = sha(path.join(tmp, 'package', f.origem)) === sha(path.join(vendor, f.destino));
      console.log(`${igual ? 'OK     ' : 'DIFERE '} ${p.pacote}@${p.versao}  ${f.destino}`);
      if (!igual) { falhas++; console.error(`::error::${f.destino} difere do pacote oficial ${p.pacote}@${p.versao}`); }
    }
    const ultima = execFileSync('npm', ['view', p.pacote, 'version'], { encoding: 'utf8' }).trim();
    if (ultima !== p.versao) console.warn(`::warning::${p.pacote}: versão em uso ${p.versao}; última publicada ${ultima}. Avalie a atualização (verifique avisos de segurança).`);
  } catch (e) {
    falhas++; console.error(`::error::falha ao verificar ${p.pacote}: ${e.message}`);
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
}
process.exit(falhas ? 1 : 0);

// Garante que as bibliotecas em vendor/ não foram alteradas em relação aos hashes registrados.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { RAIZ } = require('./helpers/carregar');

const vendor = path.join(RAIZ, 'vendor');
const linhas = fs.readFileSync(path.join(vendor, 'SHA256SUMS'), 'utf8').trim().split('\n');

test('vendor: SHA256SUMS lista todas as bibliotecas e os hashes conferem', () => {
  assert.ok(linhas.length >= 5);
  for (const l of linhas) {
    const [hash, arq] = l.split(/\s+/);
    const real = crypto.createHash('sha256').update(fs.readFileSync(path.join(vendor, arq))).digest('hex');
    assert.strictEqual(real, hash, 'hash diferente: ' + arq);
  }
});

test('vendor: VERSIONS.json aponta só para arquivos listados no SHA256SUMS', () => {
  const versoes = JSON.parse(fs.readFileSync(path.join(vendor, 'VERSIONS.json'), 'utf8'));
  const listados = new Set(linhas.map((l) => l.split(/\s+/)[1]));
  for (const p of versoes) for (const f of p.arquivos) assert.ok(listados.has(f.destino), 'não listado: ' + f.destino);
});

test('vendor: o pdf.js em uso é a versão que corrige o CVE-2024-4367 (>= 4.2.67)', () => {
  const v = JSON.parse(fs.readFileSync(path.join(vendor, 'VERSIONS.json'), 'utf8')).find((p) => p.pacote === 'pdfjs-dist').versao;
  const [a, b, c] = v.split('.').map(Number);
  assert.ok(a > 4 || (a === 4 && (b > 2 || (b === 2 && c >= 67))), 'pdf.js vulnerável: ' + v);
});

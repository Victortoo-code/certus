const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { RAIZ } = require('./helpers/carregar');
const { validar } = require('../scripts/validar-chaves');

test('validador do diretório: aceita entradas corretas e aponta os erros', async () => {
  const kp = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  const pub = Buffer.from(await crypto.subtle.exportKey('spki', kp.publicKey)).toString('base64');
  const ok = await validar([{ nome: 'Secretaria Geral', publicKeyB64: pub, status: 'ativa', adicionadaEm: '2026-12-29' }]);
  assert.deepStrictEqual(ok.erros, []);
  const ruim = await validar([
    { nome: 'A', publicKeyB64: pub }, { nome: 'A', publicKeyB64: pub },
    { nome: 'B', publicKeyB64: 'invalida==' },
    { nome: 'C', publicKeyB64: pub + 'x', status: 'revogada' },
    { nome: '', publicKeyB64: pub }
  ]);
  assert.ok(ruim.erros.length >= 4, ruim.erros.join('\n'));
});

test('validador do diretório: chave truncada (placeholder) é aviso, e erro no modo de produção', async () => {
  const lista = [{ nome: 'Placeholder', publicKeyB64: 'MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAE...' }];
  assert.strictEqual((await validar(lista)).erros.length, 0);
  assert.ok((await validar(lista)).avisos.length > 0);
  assert.ok((await validar(lista, { estrito: true })).erros.length > 0);
});

test('chaves.json do repositório (se existir) está bem formado', async () => {
  const arq = path.join(RAIZ, 'chaves.json');
  if (!fs.existsSync(arq)) return;
  const r = await validar(JSON.parse(fs.readFileSync(arq, 'utf8')));
  assert.deepStrictEqual(r.erros, [], r.erros.join('\n'));
});

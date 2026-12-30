const test = require('node:test');
const assert = require('node:assert');
const { carregar } = require('./helpers/carregar');

const c = carregar(['ITER_PADRAO', 'LIMITE_ARQUIVO_MB', 'LIMITE_LOTE', 'bufferParaBase64', 'base64ParaBuffer', 'derivarChaveDoPin',
  'criptografarComPin', 'descriptografarComPin', 'perfilValido', 'esc', 'mensagemLimites']);

test('S5: perfil novo usa PBKDF2 com 600.000 iterações; senha correta decifra e errada não', async () => {
  const r = await c.criptografarComPin('Senha1234', 'CHAVE');
  assert.strictEqual(r.iter, 600000);
  assert.strictEqual(c.ITER_PADRAO, 600000);
  assert.strictEqual(await c.descriptografarComPin('Senha1234', r.salt, r.iv, r.cifrado, r.iter), 'CHAVE');
  await assert.rejects(() => c.descriptografarComPin('Errada123', r.salt, r.iv, r.cifrado, r.iter));
});

test('S6: validação do esquema do backup importado', () => {
  const base = { id: 'p1', nome: 'V', salt: 'AAAA', iv: 'AAAA', cifrado: 'AAAA', publicKeyB64: 'AAAA', iter: 600000 };
  assert.ok(c.perfilValido(base));
  assert.ok(!c.perfilValido({ ...base, iter: 150000 }), 'perfil legado (150 mil iterações) deve ser rejeitado');
  assert.ok(!c.perfilValido({ ...base, id: "x');alert(1);//" }), 'id malicioso deve ser rejeitado');
  assert.ok(!c.perfilValido({ ...base, nome: '' }));
  assert.ok(!c.perfilValido({ id: 'p', nome: 'V' }));
  assert.ok(!c.perfilValido(null));
});

test('S3: esc() neutraliza HTML, aspas e &', () => {
  assert.strictEqual(c.esc('<img src=x onerror=alert(1)>"\'&'), '&lt;img src=x onerror=alert(1)&gt;&quot;&#39;&amp;');
  assert.strictEqual(c.esc(null), '');
});

test('limites: 50 MB por arquivo e 30 arquivos por lote', () => {
  assert.ok(c.mensagemLimites([{ name: 'a.pdf', size: 51 * 1024 * 1024 }], false));
  assert.ok(c.mensagemLimites(Array.from({ length: 31 }, () => ({ name: 'a', size: 1 })), true));
  assert.strictEqual(c.mensagemLimites([{ name: 'a', size: 10 }], true), null);
});

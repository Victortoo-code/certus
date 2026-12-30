const test = require('node:test');
const assert = require('node:assert');
const { carregar } = require('./helpers/carregar');

const c = carregar(['bufferParaBase64', 'base64ParaBuffer', 'bufferParaHex', 'keyIdDePublica', 'carregarDiretorioChaves', 'buscarChaveNoDiretorio']);
const ALG = { name: 'ECDSA', namedCurve: 'P-256' };
const novaPublica = async () => {
  const kp = await crypto.subtle.generateKey(ALG, true, ['sign', 'verify']);
  return c.bufferParaBase64(await crypto.subtle.exportKey('spki', kp.publicKey));
};

test('S4: a busca identifica chave ativa e revogada e ignora entradas inválidas', async () => {
  const ativa = await novaPublica(), revogada = await novaPublica(), fora = await novaPublica();
  const dir = [
    { nome: 'Placeholder', publicKeyB64: 'MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAE...' },
    { nome: 'Secretaria Geral', publicKeyB64: ativa, status: 'ativa' },
    { nome: 'Auditoria', chavePublica: revogada, status: 'revogada', revogadaEm: '2026-12-01' },
    null, { nome: 'Lixo', publicKeyB64: 5 }
  ];
  assert.strictEqual((await c.buscarChaveNoDiretorio(dir, await c.keyIdDePublica(ativa))).nome, 'Secretaria Geral');
  assert.strictEqual((await c.buscarChaveNoDiretorio(dir, (await c.keyIdDePublica(revogada)).toLowerCase())).status, 'revogada');
  assert.strictEqual(await c.buscarChaveNoDiretorio(dir, await c.keyIdDePublica(fora)), null);
  assert.strictEqual(await c.buscarChaveNoDiretorio(dir, { x: 1 }), null);
  assert.strictEqual(await c.buscarChaveNoDiretorio(dir, 'N/A'), null);
});

test('S4: o diretório é lido sem cache e falhas devolvem null (validação falha de forma explícita)', async () => {
  let opcoes;
  globalThis.fetch = async (_url, o) => { opcoes = o; return { ok: true, json: async () => [] }; };
  assert.deepStrictEqual(await c.carregarDiretorioChaves(), []);
  assert.strictEqual(opcoes.cache, 'no-store');
  globalThis.fetch = async () => ({ ok: false });
  assert.strictEqual(await c.carregarDiretorioChaves(), null);
  globalThis.fetch = async () => { throw new Error('offline'); };
  assert.strictEqual(await c.carregarDiretorioChaves(), null);
  globalThis.fetch = async () => ({ ok: true, json: async () => ({ nao: 'e lista' }) });
  assert.strictEqual(await c.carregarDiretorioChaves(), null);
});

const test = require('node:test');
const assert = require('node:assert');
const { carregar, regexDoSelo } = require('./helpers/carregar');

const c = carregar(['TAG_SELO', 'CONTEXTO_ASSINATURA', 'FP_VERSION', 'bufferParaBase64', 'base64ParaBuffer', 'bufferParaHex',
  'montarDadosParaAssinar', 'encontrarPosicaoSelo', 'derivarPublicaB64', 'keyIdDePublica']);
const RE = regexDoSelo();
const ALG = { name: 'ECDSA', namedCurve: 'P-256' };
const H = { name: 'ECDSA', hash: 'SHA-256' };
const enc = (t) => new TextEncoder().encode(t);
const cat = (...a) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let p = 0; a.forEach((x) => { o.set(x, p); p += x.length; }); return o; };

async function cenario() {
  const kp = await crypto.subtle.generateKey(ALG, true, ['sign', 'verify']);
  const pub = c.bufferParaBase64(await crypto.subtle.exportKey('spki', kp.publicKey));
  const pdf = enc('%PDF-1.7\n1 0 obj<</Type/Catalog>>endobj\n%%EOF');
  const payload = JSON.stringify({ nome: 'X', fpVersion: c.FP_VERSION, keyFingerprint: await c.keyIdDePublica(pub) });
  const sig = c.bufferParaBase64(await crypto.subtle.sign(H, kp.privateKey, c.montarDadosParaAssinar(pdf, payload)));
  const selo = enc(`\n${c.TAG_SELO}${sig}|${Buffer.from(payload).toString('base64')}`);
  return { kp, pdf, payload, selo };
}

// Reproduz a validação do app: localiza o selo, exige que seja o último conteúdo e confere a assinatura.
async function validar(arquivo, { kp, payload }) {
  const pos = c.encontrarPosicaoSelo(arquivo);
  if (pos < 0) return 'sem-selo';
  const m = new TextDecoder().decode(arquivo.subarray(pos)).match(RE);
  if (!m) return 'irregular';
  const ok = await crypto.subtle.verify(H, kp.publicKey, c.base64ParaBuffer(m[1]), c.montarDadosParaAssinar(arquivo.subarray(0, pos), payload));
  return ok ? 'valido' : 'invalido';
}

test('S1: documento original é validado', async () => {
  const s = await cenario();
  assert.strictEqual(await validar(cat(s.pdf, s.selo), s), 'valido');
});

test('S1: conteúdo anexado após o selo (atualização incremental) é rejeitado', async () => {
  const s = await cenario();
  const alterado = cat(s.pdf, s.selo, enc('\n2 0 obj<</Alterado true>>endobj\n%%EOF'));
  assert.strictEqual(await validar(alterado, s), 'irregular');
});

test('S1: quebra de linha após o selo é tolerada', async () => {
  const s = await cenario();
  assert.strictEqual(await validar(cat(s.pdf, s.selo, enc('\n')), s), 'valido');
});

test('S1: alterar 1 byte do PDF antes do selo invalida a assinatura', async () => {
  const s = await cenario();
  const adulterado = s.pdf.slice(); adulterado[12] ^= 1;
  assert.strictEqual(await validar(cat(adulterado, s.selo), s), 'invalido');
});

test('selo: alterar os dados do selo (payload) invalida a assinatura', async () => {
  const s = await cenario();
  const outro = { ...s, payload: s.payload.replace('"X"', '"Y"') };
  assert.strictEqual(await validar(cat(s.pdf, s.selo), outro), 'invalido');
});

test('selo V4: assinatura sem o rótulo de contexto (formato antigo) não é aceita', async () => {
  const s = await cenario();
  const antigo = cat(s.pdf, new Uint8Array([0]), enc(s.payload));
  const sigAntiga = c.bufferParaBase64(await crypto.subtle.sign(H, s.kp.privateKey, antigo));
  const seloAntigo = enc(`\n${c.TAG_SELO}${sigAntiga}|${Buffer.from(s.payload).toString('base64')}`);
  assert.strictEqual(await validar(cat(s.pdf, seloAntigo), s), 'invalido');
});

test('selo V4: mover bytes entre o PDF e o payload altera o que é assinado', () => {
  const a = c.montarDadosParaAssinar(enc('AAAA'), 'BBBB');
  const b = c.montarDadosParaAssinar(enc('AAAAB'), 'BBB');
  assert.notDeepStrictEqual(Buffer.from(a), Buffer.from(b));
});

test('selo de formato anterior (V3) não é reconhecido', () => {
  const v3 = enc('%PDF-1.7\n%%EOF\n%CHANCELA_CERTUS_V3:AAAA|BBBB');
  assert.strictEqual(c.encontrarPosicaoSelo(v3), -1);
});

test('S8: o Key ID obtido pela chave privada coincide com o da chave pública', async () => {
  const kp = await crypto.subtle.generateKey(ALG, true, ['sign', 'verify']);
  const priv = c.bufferParaBase64(await crypto.subtle.exportKey('pkcs8', kp.privateKey));
  const pub = c.bufferParaBase64(await crypto.subtle.exportKey('spki', kp.publicKey));
  assert.strictEqual(await c.keyIdDePublica(await c.derivarPublicaB64(priv)), await c.keyIdDePublica(pub));
});

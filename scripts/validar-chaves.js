#!/usr/bin/env node
// Valida o diretório de chaves (chaves.json): estrutura, chaves P-256 válidas, duplicatas e revogações.
// Uso: node scripts/validar-chaves.js chaves.json [--strict]
//   --strict: trata chave truncada/placeholder como erro (use antes de ir para produção).
const fs = require('fs');
const crypto = require('crypto');

const STATUS = ['ativa', 'revogada'];
const DATA = /^\d{4}-\d{2}-\d{2}$/;
const CAMPOS = ['nome', 'publicKeyB64', 'chavePublica', 'keyId', 'status', 'adicionadaEm', 'revogadaEm', 'motivoRevogacao', 'validaAte'];

async function validar(lista, { estrito = false } = {}) {
  const erros = [], avisos = [];
  if (!Array.isArray(lista)) return { erros: ['O diretório deve ser uma lista (array) de chaves.'], avisos };
  const ids = new Map(), nomes = new Set();
  for (let i = 0; i < lista.length; i++) {
    const e = lista[i], ref = `entrada ${i + 1}${e && e.nome ? ` (${e.nome})` : ''}`;
    if (!e || typeof e !== 'object') { erros.push(`${ref}: não é um objeto.`); continue; }
    if (typeof e.nome !== 'string' || !e.nome.trim()) erros.push(`${ref}: "nome" ausente.`);
    else if (nomes.has(e.nome.trim().toLowerCase())) erros.push(`${ref}: nome duplicado.`);
    else nomes.add(e.nome.trim().toLowerCase());
    for (const k of Object.keys(e)) if (!CAMPOS.includes(k)) avisos.push(`${ref}: campo desconhecido "${k}".`);
    const status = e.status || 'ativa';
    if (!STATUS.includes(status)) erros.push(`${ref}: status inválido "${status}" (use ativa ou revogada).`);
    if (status === 'revogada') {
      if (!DATA.test(e.revogadaEm || '')) erros.push(`${ref}: chave revogada exige "revogadaEm" no formato AAAA-MM-DD.`);
      if (typeof e.motivoRevogacao !== 'string' || !e.motivoRevogacao.trim()) erros.push(`${ref}: chave revogada exige "motivoRevogacao".`);
    }
    for (const k of ['adicionadaEm', 'validaAte']) if (e[k] !== undefined && !DATA.test(e[k])) erros.push(`${ref}: "${k}" deve estar no formato AAAA-MM-DD.`);
    const pub = e.publicKeyB64 || e.chavePublica;
    if (typeof pub !== 'string' || !pub) { erros.push(`${ref}: chave pública ausente.`); continue; }
    if (pub.includes('...')) { (estrito ? erros : avisos).push(`${ref}: chave pública truncada (placeholder) - substitua pela chave real.`); continue; }
    try {
      const der = Buffer.from(pub, 'base64');
      const chave = crypto.createPublicKey({ key: der, format: 'der', type: 'spki' });
      const det = chave.asymmetricKeyDetails || {};
      if (chave.asymmetricKeyType !== 'ec' || det.namedCurve !== 'prime256v1') { erros.push(`${ref}: a chave não é ECDSA P-256.`); continue; }
      const keyId = crypto.createHash('sha256').update(der).digest('hex').substring(0, 16).toUpperCase();
      if (ids.has(keyId)) erros.push(`${ref}: mesma chave de "${ids.get(keyId)}".`); else ids.set(keyId, e.nome);
      if (e.keyId && e.keyId.toUpperCase() !== keyId) erros.push(`${ref}: o keyId informado (${e.keyId}) não corresponde à chave (${keyId}).`);
    } catch (err) {
      erros.push(`${ref}: chave pública inválida (não é SPKI em Base64).`);
    }
  }
  return { erros, avisos };
}

module.exports = { validar };

if (require.main === module) {
  const arq = process.argv[2] || 'chaves.json';
  const estrito = process.argv.includes('--strict');
  if (!fs.existsSync(arq)) { console.error('Arquivo não encontrado: ' + arq); process.exit(2); }
  let lista;
  try { lista = JSON.parse(fs.readFileSync(arq, 'utf8')); } catch (e) { console.error('JSON inválido: ' + e.message); process.exit(1); }
  validar(lista, { estrito }).then(({ erros, avisos }) => {
    avisos.forEach((a) => console.warn('AVISO: ' + a));
    erros.forEach((e) => console.error('ERRO: ' + e));
    console.log(`${Array.isArray(lista) ? lista.length : 0} entrada(s); ${erros.length} erro(s); ${avisos.length} aviso(s).`);
    process.exit(erros.length ? 1 : 0);
  });
}

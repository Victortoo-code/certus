// Verificações estáticas do que é publicado: impedem a volta de problemas apontados no parecer da TI.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { HTML, SCRIPT, RAIZ } = require('./helpers/carregar');

const csp = (HTML.match(/Content-Security-Policy" content="([^"]*)"/) || [])[1] || '';

test('S7: a CSP existe, não usa unsafe-eval nem libera domínios externos', () => {
  assert.ok(csp, 'CSP ausente');
  assert.ok(!/unsafe-eval/.test(csp));
  assert.ok(!/https?:\/\//.test(csp), 'a CSP não deve listar domínios externos: ' + csp);
  assert.match(csp, /connect-src 'self'/);
  assert.match(csp, /object-src 'none'/);
});

test('S7/S10: o app não carrega nada de domínios externos (scripts, estilos, fontes)', () => {
  assert.ok(!/<script[^>]+src="https?:/.test(HTML));
  assert.ok(!/<link[^>]+href="https?:/.test(HTML));
  assert.ok(!/@import\s+url\(["']?https?:/.test(HTML));
  for (const proibido of ['ipwho', 'worldtimeapi', 'googleapis', 'gstatic', 'unpkg', 'cdnjs']) {
    assert.ok(!HTML.includes(proibido), 'referência proibida: ' + proibido);
  }
});

test('S2: não há eval, new Function nem document.write no app', () => {
  assert.ok(!/\beval\s*\(/.test(SCRIPT));
  assert.ok(!/new Function\s*\(/.test(SCRIPT));
  assert.ok(!/document\.write\s*\(/.test(SCRIPT));
  assert.match(SCRIPT, /isEvalSupported:\s*false/);
});

test('S3/S6: todo innerHTML com interpolação escapa os dados ou está na lista de textos fixos', () => {
  const permitidos = ['TOAST_ICONS', 'class="spinner"'];
  const suspeitas = SCRIPT.split('\n').filter((l) => l.includes('innerHTML') && l.includes('${') && !l.includes('esc(') && !permitidos.some((p) => l.includes(p)));
  assert.deepStrictEqual(suspeitas, [], 'innerHTML sem escape:\n' + suspeitas.join('\n'));
});

test('S10: o selo não grava IP, localização, provedor, dispositivo nem idioma', () => {
  const m = SCRIPT.match(/const payloadChancela = \{([\s\S]*?)\n\s*\};/);
  assert.ok(m, 'payload não encontrado');
  for (const campo of ['ip:', 'local:', 'isp:', 'dispositivo:', 'idioma:']) assert.ok(!m[1].includes(campo), 'campo proibido no selo: ' + campo);
});

test('S11: a hora do selo é rotulada como informada pelo dispositivo (não certificada)', () => {
  assert.match(SCRIPT, /Hora informada pelo dispositivo \(não certificada\)/);
  assert.ok(!/Confiável|NTP|\(UTC\) • Doc ID/.test(SCRIPT));
});

test('S13: o service worker não guarda nem serve o chaves.json do cache', () => {
  const sw = fs.readFileSync(path.join(RAIZ, 'sw.js'), 'utf8');
  const assets = sw.match(/const ASSETS = \[([\s\S]*?)\];/)[1];
  assert.ok(!assets.includes('chaves.json'));
  assert.match(sw, /pathname\.endsWith\('\/chaves\.json'\)\) return/);
  assert.match(sw, /Promise\.allSettled/);
});

test('todos os arquivos ./vendor/ referenciados existem', () => {
  const sw = fs.readFileSync(path.join(RAIZ, 'sw.js'), 'utf8');
  const refs = new Set([...(HTML + SCRIPT + sw).matchAll(/\.\/vendor\/[A-Za-z0-9._\/-]+/g)].map((m) => m[0]));
  assert.ok(refs.size >= 5);
  for (const r of refs) assert.ok(fs.existsSync(path.join(RAIZ, r)), 'arquivo ausente: ' + r);
});

test('versão: APP_VERSION coincide com a versão mais recente do CHANGELOG', () => {
  const app = SCRIPT.match(/const APP_VERSION = '([^']+)'/)[1];
  const log = fs.readFileSync(path.join(RAIZ, 'CHANGELOG.md'), 'utf8').match(/^## \[([0-9]+\.[0-9]+\.[0-9]+)\]/m)[1];
  assert.strictEqual(app, log);
  assert.strictEqual(JSON.parse(fs.readFileSync(path.join(RAIZ, 'package.json'), 'utf8')).version, app);
});

test('manifest.json é um JSON válido com nome e ícone', () => {
  const m = JSON.parse(fs.readFileSync(path.join(RAIZ, 'manifest.json'), 'utf8'));
  assert.ok(m.name && m.icons && m.icons.length);
});

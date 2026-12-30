// Carrega funções e constantes diretamente do index.html, para testar o código que realmente é publicado.
const fs = require('fs');
const path = require('path');

const RAIZ = path.join(__dirname, '..', '..');
const HTML = fs.readFileSync(path.join(RAIZ, 'index.html'), 'utf8');
const SCRIPT = [...HTML.matchAll(/<script>([\s\S]*?)<\/script>/g)].pop()[1];

function carregar(nomes) {
  const partes = [];
  for (const n of nomes) {
    const f = SCRIPT.match(new RegExp('^(async )?function ' + n + '\\([^)]*\\) \\{[\\s\\S]*?\\n\\}\\n', 'm'));
    if (f) { partes.push(f[0]); continue; }
    const c = SCRIPT.match(new RegExp('^const ' + n + '\\b[^\\n]*;', 'm'));
    if (c) { partes.push(c[0]); continue; }
    throw new Error('Símbolo não encontrado no index.html: ' + n);
  }
  return new Function(partes.join('\n') + '\nreturn {' + nomes.join(',') + '};')();
}

// Expressão regular que o validador usa para reconhecer o selo (extraída do código).
function regexDoSelo() {
  const m = SCRIPT.match(/textoSelo\.match\((\/\^[^\n]*\/)\)/);
  if (!m) throw new Error('Regex do selo não encontrada no index.html');
  return new Function('return ' + m[1])();
}

module.exports = { carregar, regexDoSelo, RAIZ, HTML, SCRIPT };

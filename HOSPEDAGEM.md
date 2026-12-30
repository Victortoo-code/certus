# Requisitos de hospedagem (para a TI)

## Onde hospedar
- **Domínio próprio da Brisanet**, em origem dedicada (não compartilhar origem com outros aplicativos: o navegador compartilha armazenamento local entre páginas da mesma origem).
- **Acesso restrito** (rede corporativa e/ou SSO). **Não usar GitHub Pages público.**
- **HTTPS obrigatório** (a criptografia e o service worker não funcionam sem ele).
- Repositório na **organização** Brisanet, com a `main` protegida.

## Arquivos
Publicar a raiz do repositório: `index.html`, `sw.js`, `manifest.json`, `chaves.json`, imagens (`favicon.png`, `logo.png`, `preview.png`) e `vendor/`.

## Tipos de arquivo
Os arquivos `.mjs` (pdf.js) **devem ser servidos como `text/javascript`**; caso contrário a pré-visualização do PDF não carrega.

## Cabeçalhos HTTP
| Cabeçalho | Valor | Por quê |
| --- | --- | --- |
| `Content-Security-Policy` | a mesma política da tag `<meta>` do `index.html`, **mais** `frame-ancestors 'none'` | A tag `<meta>` não cobre `frame-ancestors` (clickjacking) |
| `X-Content-Type-Options` | `nosniff` | Impede interpretação indevida de tipos |
| `Strict-Transport-Security` | `max-age=31536000; includeSubDomains` | Força HTTPS |
| `Referrer-Policy` | `no-referrer` | Não vazar a URL |
| `Cache-Control` | `no-cache` em `index.html`, `sw.js` e `chaves.json` | Correções e revogações precisam chegar rápido |

Política atual (referência):
```
default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: blob:; connect-src 'self'; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'none'
```

## Verificação após publicar
1. Abrir o app e conferir no console do navegador (F12) que não há bloqueios de CSP nem erros 404.
2. `curl -I https://<endereço>/vendor/pdf.min.mjs` deve mostrar `content-type: text/javascript`.
3. `curl -I https://<endereço>/chaves.json` não deve ter cache longo.
4. Chancelar e validar um PDF de teste; instalar na tela inicial no celular.
5. Executar a lista "Antes de ir para produção" do `CHANGELOG.md`.

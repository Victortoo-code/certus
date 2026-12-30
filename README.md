# Certus — Verificador de Integridade de Documentos

Ferramenta web (roda inteira no navegador, sem servidor nem banco) para aplicar um **selo de integridade** em PDFs e **verificar** se um PDF selado foi alterado depois. Uso interno da Brisanet.

## O que o Certus faz — e o que não faz
| Faz | Não faz |
| --- | --- |
| Garante que o PDF **não foi alterado** depois do selo (ECDSA P-256 + SHA-256) | Não é assinatura ICP-Brasil nem autoridade certificadora |
| Identifica o signatário **pelo diretório oficial de chaves** (`chaves.json`) | Não comprova a **hora** da chancela: ela é informada pelo dispositivo |
| Gera o *Laudo de Verificação de Integridade* em PDF | Não substitui assinatura com valor probatório pleno quando o contrato a exigir |

O escopo está formalizado (proposta) em `docs/ADR-0001-escopo-e-arquitetura.md`.

## Como funciona (resumo)
1. Cada signatário gera o próprio par de chaves no Certus, guarda a chave privada no dispositivo (protegida por senha) e envia **só a chave pública** ao responsável pelo diretório (botão "Gerar pedido de cadastro").
2. O responsável pelo diretório confere o Key ID com o signatário por um canal independente e inclui a chave no `chaves.json` por Pull Request (validado automaticamente). Por ora não há segundo aprovador nem aprovação da TI (ver `docs/POLITICA-CHAVES-PUBLICAS.md`).
3. Ao chancelar, o app grava o selo no fim do PDF. Ao validar, ele lê o Key ID do selo, procura-o **somente** no `chaves.json` e confere a assinatura. O nome exibido é o do diretório.

## Governança
- **Área dona:** Jurídico · **Responsável técnico:** Victor Morais · **Substituto:** *a definir (TI/Jurídico)*
- **Responsável pelo diretório de chaves:** victormorais@grupobrisanet.com.br (substituto a definir)
- Segurança: ver `SECURITY.md`. Mudanças: ver `CHANGELOG.md`.

## Estrutura do repositório
| Caminho | Conteúdo |
| --- | --- |
| `index.html` | Aplicação completa (interface, chancela, validação, laudo) |
| `sw.js`, `manifest.json` | Funcionamento offline e instalação como app |
| `chaves.json` | **Diretório oficial de chaves públicas** (ver `docs/POLITICA-CHAVES-PUBLICAS.md`; modelo em `chaves.exemplo.json`) |
| `vendor/` | Bibliotecas e fonte hospedadas localmente, com `SHA256SUMS` e `VERSIONS.json` |
| `tests/`, `scripts/` | Testes automatizados e utilitários |
| `docs/` | ADR, runbook de chaves, política de chaves, requisitos de hospedagem e resposta ao parecer da TI |

## Executar localmente
O navegador exige `http://localhost` ou HTTPS para a criptografia e o service worker:
```
python3 -m http.server 8080      # e abra http://localhost:8080
```

## Testes
Requer Node 20 ou superior (sem dependências para instalar):
```
npm test                          # 31 verificações: selo, diretório, senha, segurança estática, vendor
npm run validar-chaves            # valida o chaves.json
npm run validar-chaves:producao   # modo estrito: recusa chaves de exemplo/truncadas
npm run verificar-vendor          # compara vendor/ com os pacotes oficiais do npm (precisa de internet)
```
O CI (`.github/workflows/ci.yml`) roda os testes e a validação do diretório em todo Pull Request.

## Versionamento
A versão é a constante `APP_VERSION` no `index.html`; o `sw.js` e o cache a acompanham automaticamente. Cada versão aprovada recebe a tag `vX.Y.Z` e uma entrada no `CHANGELOG.md`. Os identificadores `V4`/`fpVersion` do selo são o **formato** gravado nos PDFs e só mudam quando o formato mudar.

## Hospedagem
Requisitos para a TI em `docs/HOSPEDAGEM.md` (HTTPS, domínio próprio, acesso restrito, cabeçalhos de segurança). **Não publicar em GitHub Pages público.**

## Licença e titularidade
Software de uso interno da Brisanet. Titularidade e licenciamento a definir pelo Jurídico.

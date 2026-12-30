# Changelog — Certus

Todas as mudanças relevantes da ferramenta ficam registradas aqui.
Formato inspirado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e versionamento [SemVer](https://semver.org/lang/pt-BR/).

## Como a versão funciona

- A versão do app é a constante `APP_VERSION` no `index.html` (aparece na lateral como "Certus vX.Y.Z").
- O `sw.js` é registrado como `sw.js?v=X.Y.Z` e o nome do cache vira `certus-X.Y.Z`. **Mudar só o `APP_VERSION` já renova o cache e dispara o aviso "Nova versão disponível".**
- Cada versão aprovada em Pull Request deve receber uma tag no GitHub (`vX.Y.Z`) e uma entrada neste arquivo.
- **Não confundir** com os identificadores de formato gravados dentro dos PDFs: `%CHANCELA_CERTUS_V3` (formato do selo) e `fpVersion: 2` (Key ID derivado da chave pública). Eles só mudam quando o formato do selo mudar, porque alterá-los faz documentos já chancelados deixarem de validar.

---

## [1.0.0] — 2026-12-29 — Primeira versão

Primeira versão da ferramenta, consolidando a base auditada em 2026-12-07 (repositório `verificador-integridade-contratos`, commit `f8d4bbc`) e todas as correções e evoluções feitas a partir do parecer de Análise e Homologação da TI. A ferramenta ainda não está em produção.

Os rótulos 1.2.0, 1.2.1 e 1.3.0 usados internamente durante o desenvolvimento foram consolidados nesta versão.

### Resposta ao parecer da TI

| # | Achado | Status | O que foi feito |
|---|--------|--------|-----------------|
| S1 | Bytes anexados após o selo não eram verificados (crítica) | **Corrigido** | O selo precisa ser o último conteúdo do arquivo (só espaço em branco depois dele). Qualquer atualização incremental anexada invalida o documento. |
| S2 | pdf.js vulnerável ao CVE-2024-4367 (crítica) | **Corrigido** | pdf.js atualizado de 3.11.174 para 4.10.38, hospedado em `vendor/`, com `isEvalSupported: false`. |
| S3 | XSS por dados do PDF validado | **Corrigido** | Todo dado vindo do PDF é escapado (`esc()`) antes de ir para a tela. |
| S4 | Identidade do signatário não vinculada à chave | **Corrigido no código; depende de governança** | A validação usa **somente** o diretório `chaves.json`; o nome do signatário vem do diretório, não do texto digitado. Ver "Modelo de confiança". Pendente: chaves reais cadastradas e proteção do `chaves.json`. |
| S5 | PIN fraco protegendo a chave privada | **Corrigido** | Senha de no mínimo 8 caracteres, com letras e números; PBKDF2 com 600.000 iterações. O suporte ao PIN antigo foi removido. |
| S6 | XSS via backup importado | **Corrigido** | Cartões de perfil montados sem HTML dinâmico nem `onclick` inline; esquema do backup validado antes de gravar. |
| S7 | Scripts de CDN sem SRI e sem CSP | **Corrigido (CSP com ressalva)** | **Nenhum recurso é carregado de domínio externo**: jszip, pdf.js, pdf-lib e a fonte são hospedados em `vendor/`, com hashes registrados (`SHA256SUMS`) e conferidos por teste e por verificação semanal contra o npm. CSP sem domínios externos. Ressalva: a CSP ainda permite `'unsafe-inline'` em scripts (ver pendências). |
| S8 | Key ID derivado da chave privada | **Corrigido** | Key ID passa a ser o SHA-256 da chave pública (`fpVersion: 2`) e é conferido na validação. |
| S9 | "Sair" não limpava a chave decifrada | **Corrigido (melhoria pendente)** | Os campos de chave privada são limpos ao sair, por inatividade (15 min) e ao fechar a aba. A chave ainda existe em texto na tela durante a sessão. |
| S10 | Coleta de IP, geolocalização e ISP (LGPD) | **Corrigido para novos documentos** | Coleta e envio ao `ipwho.is` removidos; `dispositivo` e `idioma` também deixaram de ser gravados no selo e no laudo; Google Fonts removido (o IP não vai mais a terceiros ao abrir o app). Pendente: avaliação do DPO sobre PDFs antigos que contêm esses dados. |
| S11 | Carimbo de tempo apresentado como confiável | **Mitigado** | Chamada ao `worldtimeapi.org` removida. A hora é rotulada "Hora informada pelo dispositivo (não certificada)", com o fuso real no lugar do "(UTC)" fixo. Não é um carimbo de tempo confiável. |
| S12 | `catch` vazios | **Parcialmente corrigido** | Os `catch` vazios registram o erro no console, e as falhas de arquivo ganharam mensagens claras. Não há trilha central de erros. |
| S13 | Service worker cache-first | **Corrigido** | Network-first para os arquivos do app; o `chaves.json` **nunca é guardado em cache**, então sem conexão a validação informa "diretório indisponível" em vez de usar uma cópia antiga (que aceitaria chave já revogada). Pré-cache tolerante a arquivos ausentes. |

| # | Recomendação | Status |
|---|--------------|--------|
| E1 | Dono técnico e área dona | **Parcial.** Responsável técnico: Victor Morais; área dona: Jurídico. Pendentes: substituto e local de hospedagem. |
| E2 | Decisão de arquitetura | **Em decisão.** Proposta: declarar o Certus como verificador de integridade de documentos internos; documentos que exijam prova forte de autoria seguem por plataforma contratada ou ICP-Brasil. |
| E3 | Testes automatizados e CI | **Preparado.** Suíte de 31 testes (`npm test`) e fluxo de CI no repositório; falta publicar e ativar a proteção da `main` |
| E4 | Proteção da `main`, PR e revisão | **Parcial.** PR obrigatório com testes passando; **sem revisão obrigatória** enquanto houver um único responsável (decisão do Jurídico, risco aceito) |
| E5 | Dependabot / SCA | **Preparado.** Dependabot para o GitHub Actions e verificação semanal de `vendor/` contra os pacotes oficiais, com aviso de versão nova |
| E6 | Runbook de backup e recuperação de chaves | **Redigido** (`docs/RUNBOOK-chaves.md`); aguarda aprovação |
| E7 | README, CODEOWNERS e ADR | **Redigidos** (`README.md`, `.github/CODEOWNERS`, `docs/ADR-0001-...`, `docs/POLITICA-CHAVES-PUBLICAS.md`, `docs/HOSPEDAGEM.md`, `SECURITY.md`); ADR em status "Proposto" |
| E8 | Telemetria mínima | **Não tratado** (prioridade baixa) |

### Modelo de confiança (S4)

- **Validação só pelo diretório.** O usuário não informa mais nenhuma chave. O validador lê o Key ID do selo, procura-o no `chaves.json` e confere a assinatura com a chave do diretório.
- **O nome mostrado é o do diretório.** Se o nome digitado no selo for diferente, a tela e o laudo registram a divergência e prevalece o do diretório.
- **Chaves revogadas.** O diretório aceita `status: "revogada"`, com `revogadaEm` e `motivoRevogacao`. A validação mostra alerta vermelho e orienta a conferir se a chancela é anterior à revogação.
- **Ao chancelar**, o app consulta o diretório pela chave usada: o nome do carimbo passa a ser o do diretório (campo travado); chave revogada é bloqueada; chave fora do diretório, ou diretório indisponível, exige confirmação.
- **Selos de versões anteriores** (sem `fpVersion: 2`) e Key IDs fora do diretório são tratados como irregulares.
- **Formato de cada entrada do `chaves.json`:** `nome`, `publicKeyB64` (ou `chavePublica`), `status` (`ativa` | `revogada`), `adicionadaEm`, e, se revogada, `revogadaEm` e `motivoRevogacao`.
- **Pedido de cadastro.** Na aba Chaves, "Gerar pedido de cadastro" monta o JSON da entrada (inclui `keyId` para conferência) e abre uma janela com **Copiar**, **Abrir no Gmail** e **E-mail padrão**, endereçados ao responsável pelo diretório (constante `EMAIL_RESPONSAVEL_DIRETORIO`).

### Adicionado

- **Laudo de Verificação de Integridade** (antes "Laudo Oficial de Auditoria"), com o aviso de que não é ICP-Brasil e de "integridade e autoria declarada". Passou a registrar o signatário do diretório, o nome digitado no selo e uma linha de divergência quando eles diferem.
- **Guia de primeiros passos dinâmico**, no lugar do card estático: painel flutuante com barra e anel de progresso. Os passos (gerar chaves, salvar perfil, pedir cadastro, entrar) concluem sozinhos conforme o uso, e o do cadastro conclui quando a chave aparece no `chaves.json`. Cada passo tem botão que leva ao campo certo e o destaca. Reabre pelo botão "Primeiros passos".
- **Registro de acessos.** Só grava entrada, saída e tentativa de senha incorreta (nome do perfil, data/hora e fuso, sem IP), limitado aos 500 mais recentes. O histórico de documentos deixou de ser gravado e o antigo é apagado ao abrir o app.
- **Avisos antes de chancelar** quando o PDF já tem assinatura digital (será invalidada) ou chancela Certus (será substituída), e mensagens claras para PDF protegido por senha ou corrompido.
- **Limites:** 50 MB por arquivo e 30 arquivos por lote, na chancela e na validação.
- **Versão visível** na lateral e **aviso de atualização** ("Nova versão disponível — Atualizar agora") quando o service worker é trocado.
- **Modo escuro**, preferência de sufixo do nome do arquivo de saída e dicas de correção nas mensagens de erro da validação.
- **Versão para celular:** navegação inferior, barra superior compacta, formulários em coluna única com campos e botões adequados ao toque, janelas em formato de painel inferior e avisos acima da barra. Aviso, só no celular, sobre backup do perfil. O `manifest.json` foi ajustado para instalação na tela inicial.
- **Telas grandes:** a escala da interface cresce em monitores maiores e a coluna de conteúdo é centralizada a partir de 1500 px.
- **Acessibilidade:** rótulos nos campos principais, foco preso nas janelas, áreas de arrastar acessíveis por teclado, avisos anunciados a leitores de tela e corretor ortográfico desligado nos campos de chave.
- **Hospedagem local** das bibliotecas e da fonte (`vendor/`: pdf.js 4.10.38, pdf-lib 1.17.1, jszip 3.10.1 e Inter), com `SHA256SUMS`, `VERSIONS.json` e licenças.
- **Testes automatizados** (`npm test`, 31 verificações sobre o código publicado), validador do `chaves.json`, verificador de `vendor/` contra o npm e fluxos de CI (testes a cada Pull Request, verificação semanal de dependências e checagem de prontidão para produção).
- **Documentação de governança:** README, SECURITY, ADR-0001, runbook de chaves, política de chaves públicas, requisitos de hospedagem e resposta ao parecer da TI.

### Alterado

- **Metadados do PDF preservados** (título, autor, criador, data de criação); só a data de modificação é atualizada. O selo e o carimbo continuam identificando o signatário.
- **Chave privada e backup:** o backup importado passa por validação de esquema; perfis antigos (PIN e 150 mil iterações) deixam de abrir.
- **Laudo em PDF:** rótulos e valores longos agora quebram em mais de uma linha (até 3 para rótulos e 4 para valores), em vez de se sobreporem ou serem cortados. Caracteres que a fonte do PDF não suporta (emoji, por exemplo) aparecem como "?" em vez de impedir a geração do laudo.
- **Downloads** liberam a memória após o uso.
- **Banco local passou à versão 2**, sem o repositório de contatos.
- **Service worker** em network-first, com `vendor/` no cache, versão do cache derivada do `APP_VERSION`, sem cache do `chaves.json` e com pré-cache tolerante.
- **Formato do selo V4:** a assinatura passa a cobrir rótulo de contexto (`CERTUS-SELO-V4`), tamanho de cada parte, PDF e dados do selo (`%CHANCELA_CERTUS_V4`, `fpVersion: 3`). Selos de formatos anteriores não são mais reconhecidos.

### Removido

- Coleta de IP, cidade e provedor (`ipwho.is`) e consulta de hora externa (`worldtimeapi.org`).
- Informar ou selecionar chave pública na validação, contatos salvos e "Usar para validar".
- Suporte ao PIN de 4 dígitos e migração de dados do `localStorage` antigo.
- Gravação de histórico de documentos.
- Qualquer carregamento por CDN ou Google Fonts; campos `dispositivo` e `idioma` do selo e do laudo.

### Verificações realizadas

- 31 testes automatizados (`npm test`) sobre o código publicado: selo ancorado ao fim do arquivo, formato V4, Key ID, diretório (chave ativa, revogada, truncada, desconhecida, indisponível), cifra com 600 mil iterações, validação do backup, escape de HTML, limites, CSP sem domínios externos, hashes de `vendor/` e consistência de versão. Testes de mutação confirmaram que a suíte falha quando uma correção é desfeita.
- Integridade das dependências: `vendor/` idêntico aos pacotes oficiais do npm.
- Janelas e etapas do guia de primeiros passos testadas em navegador simulado (jsdom).
- Sintaxe do JavaScript conferida a cada entrega.

### Pendências conhecidas

**Antes de ir para produção**
- Cadastrar no `chaves.json` as chaves públicas reais (Secretaria Geral e Auditoria e Compliance); as atuais são placeholders.
- Testar em navegadores e aparelhos reais: chancela e validação com PDFs reais, PDFs já assinados, protegidos por senha e em lote, download no iPhone, instalação na tela inicial e o layout de celular e de monitores grandes.
- Hospedar em endereço interno HTTPS da Brisanet, no repositório da organização, e não em conta pessoal nem em GitHub Pages público.
- Proteger a `main` (Pull Request obrigatório com o teste "Testes e validações" passando). Por decisão do Jurídico (30/12/2026), o cadastro e a revogação de chaves seguem **sem segundo aprovador e sem aprovação da TI** por ora (risco aceito, a revisitar quando houver substituto).
- Definir o substituto do responsável técnico e o do responsável pelo diretório.
- Avaliação do DPO sobre os PDFs antigos que contêm IP e localização.
- Executar o teste de ponta a ponta do S1 com um PDF real com atualização incremental (recomendado pelo parecer ao time de segurança).

**Limitações conhecidas**
- A hora do selo é a do dispositivo; não é carimbo de tempo confiável.
- Chancelar regrava o PDF por completo, o que invalida assinaturas digitais existentes (o app avisa antes).
- Não há suporte a mais de uma chancela por documento nem a assinatura PAdES/ICP-Brasil.
- O diretório de chaves não é assinado e não tem validade por chave; seu controle depende do repositório.
- A CSP ainda usa `'unsafe-inline'` (JavaScript em arquivo único e `onclick` inline).
- O pdf.js em uso (4.10.38) corrige o CVE-2024-4367; a única vulnerabilidade de 2026 localizada na pesquisa de 29/12/2026 (CVE-2026-16633) atinge as versões 5.6.83 a 6.2.107 e não a 4.10.38. Há versões mais novas (6.x): avaliar a atualização com testes em navegador real.
- A chave privada decifrada fica em texto na tela durante a sessão.
- Navegadores de celular podem apagar os dados do site após longo período sem uso; o backup do perfil é obrigatório.

**Ideias futuras**
- Cadeia de chancelas e papel do signatário (revisado, aprovado, contratante).
- Validação em lote com relatório consolidado e modo "somente validar" para terceiros.
- Verificador do `chaves.json` no CI e validade (`validaAte`) por chave.
- Registro central de hashes e carimbo de tempo (RFC 3161).

---

## Base auditada (anterior à 1.0.0)

Código recebido em 2026-12-07: `index.html` único de 2.235 linhas, rótulos internos `v3.0` e cache `certus-v6`, selo `%CHANCELA_ECDSA_V3`, pdf.js 3.11.174, coleta de IP e geolocalização, PIN de 4 caracteres e identidade digitada livremente. Resultado do parecer: **requer adequação antes de adotar**, com 13 achados de código (2 críticos, 4 altos, 5 médios, 2 baixos) e 8 recomendações de engenharia.

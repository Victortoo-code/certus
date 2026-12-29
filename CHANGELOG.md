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
| S7 | Scripts de CDN sem SRI e sem CSP | **Corrigido (CSP com ressalva)** | jszip e pdf.js hospedados localmente; pdf-lib mantido por CDN com SRI. CSP adicionada. Ressalva: a CSP ainda permite `'unsafe-inline'` em scripts (ver pendências). |
| S8 | Key ID derivado da chave privada | **Corrigido** | Key ID passa a ser o SHA-256 da chave pública (`fpVersion: 2`) e é conferido na validação. |
| S9 | "Sair" não limpava a chave decifrada | **Corrigido (melhoria pendente)** | Os campos de chave privada são limpos ao sair, por inatividade (15 min) e ao fechar a aba. A chave ainda existe em texto na tela durante a sessão. |
| S10 | Coleta de IP, geolocalização e ISP (LGPD) | **Corrigido para novos documentos** | Coleta e envio ao `ipwho.is` removidos; nada disso é gravado em selos, laudos ou histórico. Pendente: avaliação do DPO sobre PDFs antigos que já contêm esses dados. |
| S11 | Carimbo de tempo apresentado como confiável | **Mitigado** | Chamada ao `worldtimeapi.org` removida. A hora é rotulada "Hora informada pelo dispositivo (não certificada)", com o fuso real no lugar do "(UTC)" fixo. Não é um carimbo de tempo confiável. |
| S12 | `catch` vazios | **Parcialmente corrigido** | Os `catch` vazios registram o erro no console, e as falhas de arquivo ganharam mensagens claras. Não há trilha central de erros. |
| S13 | Service worker cache-first | **Corrigido** | Estratégia network-first: correções e mudanças no diretório chegam sem troca manual de cache. |

| # | Recomendação | Status |
|---|--------------|--------|
| E1 | Dono técnico e área dona | **Parcial.** Responsável técnico: Victor Morais; área dona: Jurídico. Pendentes: substituto e local de hospedagem. |
| E2 | Decisão de arquitetura | **Em decisão.** Proposta: declarar o Certus como verificador de integridade de documentos internos; documentos que exijam prova forte de autoria seguem por plataforma contratada ou ICP-Brasil. |
| E3 | Testes automatizados e CI | **Pendente** |
| E4 | Proteção da `main`, PR e revisão | **Pendente** |
| E5 | Dependabot / SCA | **Pendente** (as bibliotecas estão com versão fixa) |
| E6 | Runbook de backup e recuperação de chaves | **Parcial.** Há aviso de backup no celular; falta o documento. |
| E7 | README, CODEOWNERS e ADR | **Parcial.** README e CODEOWNERS redigidos; ADR pendente. |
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
- **Hospedagem local** das bibliotecas (`vendor/`: pdf.js 4.10.38 e jszip 3.10.1).

### Alterado

- **Metadados do PDF preservados** (título, autor, criador, data de criação); só a data de modificação é atualizada. O selo e o carimbo continuam identificando o signatário.
- **Chave privada e backup:** o backup importado passa por validação de esquema; perfis antigos (PIN e 150 mil iterações) deixam de abrir.
- **Downloads** liberam a memória após o uso.
- **Banco local passou à versão 2**, sem o repositório de contatos.
- **Service worker** em network-first, com `vendor/` no cache, e versão do cache derivada do `APP_VERSION`.

### Removido

- Coleta de IP, cidade e provedor (`ipwho.is`) e consulta de hora externa (`worldtimeapi.org`).
- Informar ou selecionar chave pública na validação, contatos salvos e "Usar para validar".
- Suporte ao PIN de 4 dígitos e migração de dados do `localStorage` antigo.
- Gravação de histórico de documentos.
- Scripts de jszip e pdf.js por CDN.

### Verificações realizadas

- Lógica de validação (selo ancorado ao fim do arquivo, Key ID pela chave pública, busca no diretório com chave ativa, revogada, truncada e desconhecida), cifra com 600 mil iterações e registro de acessos testados em Node.
- Janelas e etapas do guia de primeiros passos testadas em navegador simulado (jsdom).
- Sintaxe do JavaScript conferida a cada entrega.

### Pendências conhecidas

**Antes de ir para produção**
- Cadastrar no `chaves.json` as chaves públicas reais (Secretaria Geral e Auditoria e Compliance); as atuais são placeholders.
- Testar em navegadores e aparelhos reais: chancela e validação com PDFs reais, PDFs já assinados, protegidos por senha e em lote, download no iPhone, instalação na tela inicial e o layout de celular e de monitores grandes.
- Hospedar em endereço interno HTTPS da Brisanet, no repositório da organização, e não em conta pessoal nem em GitHub Pages público.
- Proteger a `main` (PR com revisão obrigatória), incluindo aprovação do Jurídico e da TI para qualquer mudança no `chaves.json`.
- Definir o substituto do responsável técnico e o do responsável pelo diretório.
- Avaliação do DPO sobre os PDFs antigos que contêm IP e localização.
- Executar o teste de ponta a ponta do S1 com um PDF real com atualização incremental (recomendado pelo parecer ao time de segurança).

**Limitações conhecidas**
- A hora do selo é a do dispositivo; não é carimbo de tempo confiável.
- Chancelar regrava o PDF por completo, o que invalida assinaturas digitais existentes (o app avisa antes).
- Não há suporte a mais de uma chancela por documento nem a assinatura PAdES/ICP-Brasil.
- O diretório de chaves não é assinado e não tem validade por chave; seu controle depende do repositório.
- A CSP ainda usa `'unsafe-inline'` (JavaScript em arquivo único); não há testes automatizados nem CI.
- A chave privada decifrada fica em texto na tela durante a sessão.
- Navegadores de celular podem apagar os dados do site após longo período sem uso; o backup do perfil é obrigatório.

**Ideias futuras**
- Cadeia de chancelas e papel do signatário (revisado, aprovado, contratante).
- Validação em lote com relatório consolidado e modo "somente validar" para terceiros.
- Verificador do `chaves.json` no CI e validade (`validaAte`) por chave.
- Registro central de hashes e carimbo de tempo (RFC 3161); formato de selo com rótulo de contexto e tamanhos assinados.

---

## Base auditada (anterior à 1.0.0)

Código recebido em 2026-12-07: `index.html` único de 2.235 linhas, rótulos internos `v3.0` e cache `certus-v6`, selo `%CHANCELA_ECDSA_V3`, pdf.js 3.11.174, coleta de IP e geolocalização, PIN de 4 caracteres e identidade digitada livremente. Resultado do parecer: **requer adequação antes de adotar**, com 13 achados de código (2 críticos, 4 altos, 5 médios, 2 baixos) e 8 recomendações de engenharia.

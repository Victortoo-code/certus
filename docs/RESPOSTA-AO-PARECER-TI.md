# Resposta ao parecer de Análise e Homologação — Certus 1.0.0

**Data:** 29/12/2026 · **Base auditada:** commit `f8d4bbc` (07/12/2026) · **Responsável técnico:** Victor Morais (Jurídico)

Prezados,

Segue o resumo do tratamento de cada ponto do parecer. As evidências estão no `CHANGELOG.md` (tabelas S1–S13 e E1–E8) e podem ser reproduzidas com `npm test` (31 verificações) e `npm run verificar-vendor`.

## 1. Achados de código

| # | Sev. | Situação | Resumo do tratamento |
| --- | --- | --- | --- |
| S1 | Crítica | Corrigido | O selo precisa ser o último conteúdo do arquivo; conteúdo anexado depois invalida o documento. Coberto por teste. |
| S2 | Crítica | Corrigido | pdf.js 4.10.38 (corrige o CVE-2024-4367), hospedado em `vendor/`, idêntico ao pacote oficial, com `isEvalSupported: false`. Pesquisa de 29/12/2026: o CVE-2026-16633 do pdf.js atinge 5.6.83 a 6.2.107, fora da versão em uso. |
| S3 | Alta | Corrigido | Escape de todos os dados exibidos em HTML; teste automático impede novo `innerHTML` sem escape. |
| S4 | Alta | Corrigido no código; depende de governança | A validação usa somente o `chaves.json`; o nome vem do diretório; revogação suportada. Falta cadastrar as chaves reais e proteger o diretório (ver §3). |
| S5 | Alta | Corrigido | Senha de 8+ caracteres com letras e números; PBKDF2 com 600.000 iterações; PIN legado removido. |
| S6 | Média | Corrigido | Perfis montados sem HTML dinâmico; backup importado validado por esquema. |
| S7 | Alta | Corrigido, com ressalva | Nenhum recurso externo (bibliotecas e fonte locais, com hashes conferidos); CSP sem domínios externos. Ressalva: `'unsafe-inline'` permanece até separar o JavaScript do HTML. |
| S8 | Média | Corrigido | Key ID derivado da chave pública e conferido na validação. |
| S9 | Média | Corrigido, com ressalva | Campos de chave limpos ao sair, por inatividade (15 min) e ao fechar a aba. A chave decifrada ainda existe na memória durante a sessão. |
| S10 | Média | Corrigido para novos documentos | Sem coleta de IP, cidade, provedor, dispositivo e idioma; sem Google Fonts. Pendente: DPO sobre PDFs antigos. |
| S11 | Média | Mitigado | Hora rotulada como "informada pelo dispositivo (não certificada)". Não é carimbo de tempo confiável. |
| S12 | Baixa | Parcial | Erros registrados no console e mensagens claras; sem trilha central. |
| S13 | Baixa | Corrigido | Network-first; o `chaves.json` nunca é servido do cache. |

## 2. Recomendações de engenharia

| # | Situação |
| --- | --- |
| E1 Dono técnico | Responsável técnico definido; **substituto pendente** |
| E2 Arquitetura | Proposta formalizada no `docs/ADR-0001`; **aguarda aprovação** |
| E3 Testes e CI | Suíte e fluxos de CI prontos; **a ativar com a publicação e a proteção da `main`** |
| E4 Gitflow | **A configurar:** PR obrigatório com testes; sem revisão obrigatória enquanto houver um único responsável (risco aceito pelo Jurídico) |
| E5 Dependências | Dependabot e verificação semanal de `vendor/` prontos |
| E6 Runbook | `docs/RUNBOOK-chaves.md` |
| E7 Documentação | README, ADR, política de chaves, hospedagem e SECURITY |
| E8 Telemetria | Não tratado (sem backend) |

## 3. O que precisamos da TI e das demais áreas
1. **Hospedagem:** domínio próprio, HTTPS, acesso restrito e cabeçalhos de segurança (`docs/HOSPEDAGEM.md`); repositório na organização, fora de conta pessoal e de GitHub Pages público.
2. **Proteção da `main`:** Pull Request obrigatório com os testes passando. **Decisão do Jurídico (risco aceito, a revisitar quando houver substituto):** o cadastro e a revogação de chaves são feitos pelo responsável pelo diretório, **sem segundo aprovador e sem aprovação da TI**; os controles compensatórios estão em `docs/POLITICA-CHAVES-PUBLICAS.md`. Se a TI entender que é necessário revisão independente, indicar o revisor.
3. **Chaves reais** da Secretaria Geral e da Auditoria e Compliance, seguindo `docs/POLITICA-CHAVES-PUBLICAS.md`.
4. **Decisão do escopo (ADR-0001)** com Jurídico, TI e Segurança.
5. **DPO:** PDFs antigos que contêm IP/localização e registro das finalidades do tratamento.
6. **Substitutos** do responsável técnico e do responsável pelo diretório.
7. **Testes em ambiente real:** navegadores e aparelhos, PDFs reais (inclusive o teste de ponta a ponta da S1 pedido pelo parecer ao time de segurança).

## 4. Limitações conhecidas (declaradas)
Hora do selo não confiável; regravação do PDF invalida assinaturas digitais existentes (o app avisa); sem cadeia de múltiplas chancelas; diretório não assinado; `'unsafe-inline'` na CSP; versões mais novas do pdf.js disponíveis, a avaliar com testes em navegador real.

Atenciosamente,
Victor Morais — Jurídico / Responsável técnico do Certus

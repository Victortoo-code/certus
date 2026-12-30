# ADR-0001 — Escopo e arquitetura do Certus

- **Status:** Proposto (aguardando aprovação de Jurídico, TI e Segurança da Informação)
- **Data:** 2026-12-29
- **Decisores:** Jurídico (área dona), TI, Segurança da Informação

## Contexto
O parecer de homologação da TI (07/12/2026) apontou que o Certus, tal como recebido, aceitava identidade digitada livremente, não detectava alterações anexadas ao PDF e tinha dependências vulneráveis. A ferramenta roda 100% no navegador, sem servidor. É preciso decidir **o que ela promete** e **onde está a âncora de confiança**.

## Decisão (proposta)
1. **Escopo:** o Certus é um **verificador de integridade de documentos internos**. Ele atesta que o PDF não mudou depois do selo e identifica o signatário pelo diretório oficial. **Não é** assinatura ICP-Brasil e **não comprova a hora** da chancela.
2. **Âncora de confiança:** o diretório `chaves.json`, controlado por Pull Request, validado automaticamente e aprovado pelo responsável pelo diretório (Jurídico), sem segundo aprovador por ora. A validação **não aceita chave informada pelo usuário**.
3. **Documentos que exijam prova forte de autoria ou de data** seguem por plataforma de assinatura contratada ou ICP-Brasil.
4. **Sem backend nesta versão.** Evolução futura (carimbo de tempo confiável, registro central de hashes, diretório assinado) é decisão separada.
5. **Formato do selo V4:** a assinatura cobre rótulo de contexto + tamanho de cada parte + PDF + dados do selo; o selo deve ser o último conteúdo do arquivo.

## Alternativas consideradas
| Alternativa | Por que não agora |
| --- | --- |
| Assinatura contratada / ICP-Brasil para tudo | Custo e fluxo; é a rota recomendada para o que exigir prova forte |
| Backend próprio (diretório, revogação e registro central) | Resolve a causa raiz de identidade e tempo, mas é projeto de desenvolvimento maior |
| Assinatura PAdES padrão no PDF | Maior compatibilidade e força probatória; exige reescrever o formato e o componente de assinatura |

## Consequências
- (+) A identidade deixa de ser texto livre; revogação é possível; sem dados pessoais de rede.
- (−) A confiança depende da **governança do `chaves.json`**. **Risco aceito pelo Jurídico (30/12/2026):** uma única pessoa cadastra e revoga chaves, sem segundo aprovador nem aprovação da TI; a conta dessa pessoa passa a ser o ponto crítico (controles compensatórios em `docs/POLITICA-CHAVES-PUBLICAS.md`). A decisão deve ser revista quando houver um substituto.
- (−) A hora do selo não é confiável; contratos em que a data importe precisam de outro mecanismo.
- (−) Chancelar regrava o PDF e invalida assinaturas digitais já existentes (o app avisa antes).

# Política de segurança

## Como reportar uma vulnerabilidade
Envie os detalhes **de forma privada** (não abra issue pública) para **victormorais@grupobrisanet.com.br**, com cópia para a equipe de Segurança da Informação da Brisanet. Inclua: o que foi observado, como reproduzir, versão do Certus (aparece na lateral do app) e navegador.

## Escopo
Falhas de integridade do selo, validação, identificação do signatário, guarda das chaves, exposição de dados e dependências em `vendor/`.

## Fora do escopo
Limitações já documentadas no `CHANGELOG.md` (por exemplo, a hora do selo é informada pelo dispositivo e não é carimbo de tempo confiável).

## O que fazer ao suspeitar que uma chave foi comprometida
Siga o `docs/RUNBOOK-chaves.md` (seção "Suspeita de comprometimento"): a chave deve ser revogada no `chaves.json` imediatamente.

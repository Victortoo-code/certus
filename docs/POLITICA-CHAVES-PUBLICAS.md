# Política de gestão do diretório de chaves públicas (`chaves.json`)

O diretório é o que define **quem o Certus reconhece**. Alterá-lo equivale a conceder ou retirar a confiança.

## Modelo de governança (decisão do Jurídico, 30/12/2026)
O **responsável pelo diretório** (hoje, Victor Morais) cadastra e revoga chaves **sozinho**: não há segundo aprovador nem aprovação da TI por enquanto. É um **risco aceito**, porque a conta dessa pessoa passa a ser o ponto crítico da confiança do sistema. Esta decisão deve ser **revista quando houver um substituto** (ver "Como endurecer depois").

## Princípios
1. Cada signatário gera o **próprio** par de chaves. A chave privada nunca é enviada a ninguém.
2. Só entra no diretório a **chave pública**, por Pull Request do responsável pelo diretório.
3. O histórico do Git é a trilha de auditoria: o que mudou, quando e a descrição do Pull Request, onde fica registrado **como a identidade foi confirmada**.

## Cadastro
1. O signatário usa **Gerar pedido de cadastro** (aba Chaves) e envia o pedido ao responsável pelo diretório.
2. O responsável **confere a identidade e o Key ID por um canal independente** (telefone ou pessoalmente): o `keyId` do pedido deve ser igual ao exibido na tela do signatário. Esse é o controle que impede a troca da chave no caminho.
3. Ajusta o `nome` para o padrão que deve aparecer nos documentos e abre o Pull Request preenchendo o modelo (canal e data da confirmação). O `npm run validar-chaves` do CI precisa passar.
4. Faz o merge. A chave passa a valer quando o arquivo for publicado.

## Controles compensatórios (para uma única pessoa)
- **Autenticação em dois fatores** ativa na conta do GitHub do responsável, com códigos de recuperação guardados fora do computador de uso diário.
- **Registro de cada confirmação** no Pull Request (canal e data), preenchendo o modelo.
- **Commits assinados** (opcional, recomendado).
- **Revisão periódica do diretório** (sugestão: a cada semestre): comparar a lista de chaves ativas com o quadro de pessoas e revogar quem saiu ou mudou de função.
- **Revogação sem espera** em caso de perda ou suspeita (ver `RUNBOOK-chaves.md`).
- **Validação automática:** o CI recusa JSON malformado, chaves inválidas, duplicatas e revogações incompletas.

## Formato de cada entrada
| Campo | Obrigatório | Descrição |
| --- | --- | --- |
| `nome` | sim | Como deve aparecer nos documentos e no laudo |
| `publicKeyB64` (ou `chavePublica`) | sim | Chave pública ECDSA P-256 em SPKI/Base64 |
| `keyId` | não | Conferência humana (o app o ignora) |
| `status` | não | `ativa` (padrão) ou `revogada` |
| `adicionadaEm` | não | `AAAA-MM-DD` |
| `revogadaEm`, `motivoRevogacao` | se revogada | Data e motivo |
| `validaAte` | não | Reservado para futura validade por chave |

## Revogação
Alterar `status` para `revogada` com data e motivo, pelo mesmo fluxo de Pull Request (imediatamente, se for comprometimento). Não apagar a entrada: a revogação precisa continuar visível para quem validar documentos antigos.

## Configuração no GitHub (enquanto houver um único responsável)
Na proteção da `main` (*Settings > Rules*): exigir **Pull Request** e o teste **"Testes e validações"** passando, com **0 aprovações obrigatórias**. Assim o responsável faz o próprio merge, mas nada entra com o JSON quebrado e tudo fica registrado. Como o autor não pode aprovar o próprio Pull Request no GitHub, **não ative "exigir revisão"** enquanto não houver um segundo revisor; isso travaria os merges.

## Como endurecer depois
Quando houver um substituto ou quando a TI exigir revisão independente: ativar a linha do `/chaves.json` no `.github/CODEOWNERS` com o segundo responsável, exigir "revisão dos donos do código" na proteção da `main` e atualizar este documento e o `ADR-0001`.

## Boas práticas
- Nunca reutilizar o mesmo nome para pessoas diferentes; se o signatário mudar de função, cadastrar nova chave.
- Antes de ir para produção, `npm run validar-chaves:producao` deve passar (sem chaves de exemplo).

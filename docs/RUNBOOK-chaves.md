# Runbook — guarda, recuperação e revogação de chaves

## Como a chave é guardada
A chave privada fica **somente no dispositivo do signatário**, cifrada com a senha escolhida (mín. 8 caracteres, com letras e números; PBKDF2, 600.000 iterações). **Não existe recuperação de senha**: quem esquece a senha perde o acesso àquela chave.

## Rotina do signatário
1. Após criar o perfil, **baixe o backup** (botão 💾) e guarde-o em local seguro, separado da senha.
2. Envie ao responsável pelo diretório **somente o pedido de cadastro** (chave pública). Nunca envie a chave privada, o backup ou a senha.
3. No celular, o navegador pode apagar os dados do site se ele ficar semanas sem uso: mantenha o backup e, se possível, instale o Certus na tela inicial.

## Troca de computador ou celular
Importe o backup do perfil no novo dispositivo (aba Chaves) e use a mesma senha.

## Perdi a chave, a senha ou o backup
1. Os documentos **já chancelados continuam válidos** (a chave pública segue no diretório).
2. Avise o responsável pelo diretório e peça a **revogação** da chave perdida (abaixo), com o motivo "perda de acesso".
3. Gere um novo par de chaves e faça um novo pedido de cadastro.

## Suspeita de comprometimento (dispositivo perdido/roubado, senha vazada)
1. **Revogar imediatamente** — Pull Request alterando a entrada no `chaves.json`:
   ```json
   "status": "revogada", "revogadaEm": "AAAA-MM-DD", "motivoRevogacao": "Motivo"
   ```
   O app passa a bloquear novas chancelas com essa chave e a mostrar alerta vermelho ao validar documentos assinados por ela.
2. Levantar os documentos chancelados com essa chave **depois da data suspeita**. Atenção: a hora do selo é informada pelo dispositivo e **não é prova**; use também registros externos (e-mail, sistema de contratos).
3. Gerar novo par e novo cadastro. Registrar o incidente conforme o processo de segurança da Brisanet.

## Quem faz o quê
| Ação | Responsável |
| --- | --- |
| Gerar o par e guardar backup | Signatário |
| Conferir identidade e incluir/revogar no `chaves.json` | Responsável pelo diretório (sozinho, por ora) |
| Avaliar impacto de uma revogação | Jurídico e Segurança |

Responsável pelo diretório: victormorais@grupobrisanet.com.br (substituto a definir).

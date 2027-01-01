# Assistente pessoal

App de celular para conversar por texto ou voz, com agenda, tarefas, notas, rascunho de e-mail e consulta à Wikipédia. Não precisa de assinatura nem de servidor.

- **IA:** Gemini, no plano grátis, com a chave de cada pessoa. A chave fica só no navegador dela e nunca deve entrar neste repositório. Para trocar de fornecedor, mude só `ia.js`.
- **Voz:** a do próprio navegador (`voz.js`).
- **Dados:** ficam no aparelho (`dados.js`). Não há sincronização entre aparelhos; use "Salvar cópia" em Ajustes.
- **Mascote:** um bonequinho laranja em pixel (`boneco.js`), que também gera os ícones.
- **Hospedagem:** qualquer uma de arquivos estáticos com HTTPS. `netlify.toml` traz os cabeçalhos de segurança do Netlify.

Agenda e e-mail nunca são salvos ou enviados pela IA: ela mostra um cartão e a pessoa confirma.

Testes: `npm test` nesta pasta. Fontes Gabarito e Atkinson Hyperlegible Next sob a licença SIL OFL 1.1 (`fontes/`).

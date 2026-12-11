# StudyAI Gateway

Servidor separado do GitHub Pages. Executa o modelo aberto GPT-OSS 120B pelo Workers AI, sem chave de NVIDIA, OpenAI ou outro provedor no navegador. O plano gratuito do Cloudflare tem limite de uso; não é capacidade ilimitada.

## Publicar uma vez (administrador)
1. Entre na Cloudflare e ative Workers. No painel de Workers, importe este repositório GitHub, selecione a pasta raiz do projeto `server` e o comando de deploy `npx wrangler deploy`. Alternativamente, no computador, execute `cd server && npx wrangler login && npx wrangler deploy`.
2. Copie a URL HTTPS do Worker. Teste `/health`. Edite `server/config.js` no GitHub com a URL do Worker, sem barra final. O GitHub Pages publicará o frontend automaticamente.
3. Cada aluno poderá criar uma conta StudyAI, entrar e perguntar. A chave de API é opcional para integrações externas; o chat usa a sessão de login.

## API
- `POST /auth/register`: email, password (10-128 caracteres), name, invite (opcional, se administrador configurou REGISTRATION_CODE).
- `POST /auth/login`: email e password. Retorna session e user.
- `GET /auth/me`, `POST /auth/logout`: Authorization: Bearer <session>.
- `GET /api/keys`, `POST /api/keys` (name), `DELETE /api/keys` (id): sessão autenticada. A chave é retornada uma única vez.
- `POST /v1/chat/completions`: Authorization: Bearer <session ou chave study_...>, corpo OpenAI-compatible com messages; retorna resposta JSON e references. A pesquisa usa Wikipédia antes da geração. Não é um buscador geral.

## Segurança e limites
As senhas são derivadas com PBKDF2-SHA256, salt individual; sessões e chaves são armazenadas por hash e têm validade. 20 requisições de IA por usuário/dia e 100 globais/dia; a Cloudflare também impõe suas próprias cotas. O limite global deve ser ajustado conforme orçamento. Cadastros têm limitação por IP. Para lançamento público com mais usuários, configurar verificação de email, recuperação de senha, proteção contra bots, monitoração e política de privacidade. Para teste fechado, configure segredo REGISTRATION_CODE via Wrangler.

O modelo é de pesos abertos e a infraestrutura é hospedada pela Cloudflare, não um modelo treinado do zero pelo StudyAI. Nenhuma credencial de provedor é necessária para os alunos.

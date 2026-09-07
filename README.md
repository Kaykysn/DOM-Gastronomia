# DOM Gastronomia — versão auditada

Site público, cardápio conectado ao PostgreSQL, solicitações de reserva e painel administrativo em `/admin`.
Frontend: React + Vite + TypeScript. Backend: Node.js + Express + Prisma + PostgreSQL. Imagens: Cloudinary.

As correções desta entrega e os limites da validação estão em [AUDITORIA.md](AUDITORIA.md).
Não houve publicação, acesso ao seu banco real ou uso de suas credenciais nos testes.

## Aplicar esta versão no projeto existente

1. Extraia em uma pasta nova. Guarde uma cópia da versão anterior e dos seus arquivos de ambiente fora do Git.
2. Use **Node.js 24**. Confira `node --version` e `npm --version`.
3. Preserve seu `backend/.env` e seu `.env.local` na raiz. Eles não estão no ZIP corrigido.
4. Compare com os dois `.env.example`. Localmente use `TRUST_PROXY_HOPS=0`, `NODE_ENV=development`,
   `CORS_ALLOWED_ORIGINS=http://localhost:5173` e `VITE_API_BASE_URL=http://localhost:3333`.
5. Se havia `UPLOAD_PROVIDER=mock` no ambiente local, altere para `cloudinary`. Mock agora é exclusivo dos testes.
   Sem credenciais do Cloudinary, o backend local funciona e informa que o upload está indisponível.
6. Execute os comandos abaixo. **Não apague o banco, não execute `migrate reset` e não substitua migrations já aplicadas.**

Na raiz do projeto:

```sh
npm ci
npm run check
```

Na pasta backend:

```sh
cd backend
npm ci
npm run prisma:generate
npm run check
npm run prisma:migrate:deploy
```

`npm run check` usa dados fictícios e um PostgreSQL descartável em WASM para os testes de integração.
Ele não aplica migrations no seu banco. O comando `prisma:migrate:deploy` é o passo que aplica as migrations
pendentes no banco definido por você em `DATABASE_URL`; faça backup antes dessa atualização.

A nova migration `20260907220000_audit_hardening` apenas adiciona as tabelas de limite de tentativas e de
exclusão de imagens. As migrations anteriores foram preservadas. IDs legados como `sushi` e
`prod-sushi-01` continuam aceitos. Não renomeie identificadores antigos do Cloudinary.

Se o npm pedir revisão de scripts de instalação, revise as dependências indicadas e autorize somente as necessárias
para Prisma, processamento de imagens e ferramentas de build. Não é necessário usar `--force` nem liberar todos os scripts.

## Primeira instalação e admin inicial

Somente se os arquivos de ambiente ainda não existirem, no terminal Windows:

```bat
copy .env.example .env.local
cd backend
copy .env.example .env
```

Edite o ambiente local. Configure um PostgreSQL seu, o segredo JWT e o admin inicial. Para gerar um segredo aleatório:

```sh
node -e "console.log(require('node:crypto').randomBytes(48).toString('base64'))"
```

Guarde o resultado apenas no `backend/.env` / configuração privada do provedor. Nunca use prefixo `VITE_` para segredos.

Depois da instalação e das migrations:

```sh
npm run prisma:seed
```

O seed usa `SEED_ADMIN_EMAIL` e `SEED_ADMIN_PASSWORD`. Não há senha padrão.
A senha inicial precisa ter pelo menos 12 caracteres e no máximo 72 bytes em UTF-8.
Um admin existente não tem a senha sobrescrita. O cardápio de exemplo cria registros ausentes, preservando
nomes, preços, estado ativo e imagens dos registros existentes. Use o seed para a instalação inicial;
rodá-lo novamente pode recriar itens de exemplo que tenham sido excluídos.

Entre no painel, troque a senha em **Configurações** e retire `SEED_ADMIN_PASSWORD` do ambiente.
Para conteúdo comercial real, revise textos, preços, fotos e disponibilidade pelo painel.

## Rodar no computador

Terminal 1, na pasta backend:

```sh
npm run dev
```

Terminal 2, na raiz:

```sh
npm run dev
```

- Site: http://localhost:5173
- Admin: http://localhost:5173/admin
- API: http://localhost:3333
- Processo ativo: http://localhost:3333/health/live
- Banco disponível: http://localhost:3333/health/ready

Use **localhost nos dois serviços**, sem misturar com 127.0.0.1, para manter origem e cookies coerentes.
No desenvolvimento, os dois processos precisam estar rodando. Na hospedagem, eles ficam sob gerenciamento do provedor.

## Testes e comandos

Frontend:
- `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`.
- `npm run check` reúne as quatro verificações.

Backend:
- `npm run typecheck`, `npm run lint`, `npm test`, `npm run test:integration`, `npm run build`.
- `npm run check` reúne essas verificações.
- Integração: cria um banco descartável PGlite, aplica migrations com a CLI Prisma duas vezes e exercita a API HTTP.
- `npm audit` e `npm audit --omit=dev` verificam dependências conhecidas pelo registro npm no momento da consulta.

O build do backend usa `tsconfig.build.json` para não empacotar os testes.
O build público não inclui source maps. Isso reduz detalhes de diagnóstico publicados; **o JavaScript do navegador continua público**.

## Imagens

O painel aceita JPEG, PNG e WebP: até 5 MB, 20 megapixels, uma imagem por envio e dez por produto.
Há validação de conteúdo, decodificação real, remoção de metadados e conversão para WebP.
Uploads simultâneos são limitados por processo.

O banco guarda exatamente o `public_id` e a `secure_url` devolvidos pelo Cloudinary.
Chaves novas não incluem extensão; chaves antigas são preservadas literalmente.
Ao excluir imagem ou produto, o item sai do catálogo e uma tarefa persistente remove o arquivo do Cloudinary
em segundo plano, com novas tentativas se houver falha. O servidor precisa continuar rodando para processar essa fila.
A invalidação do cache do provedor pode levar tempo adicional.

Antes de publicar, teste com sua conta real: enviar PNG pelo admin, verificar exibição e `Content-Type: image/webp`,
excluir pelo painel e confirmar a remoção do asset no Cloudinary. Os testes automáticos usam um dublê de armazenamento.

## Publicação

Configuração necessária antes de publicar:

- Frontend e API com HTTPS, preferencialmente `domgastronomia.com.br` e `api.domgastronomia.com.br`.
  Domínios separados como `*.vercel.app` e `*.railway.app` não compartilham o mesmo site para os cookies Strict.
  Use seus subdomínios ou um proxy sob a mesma origem; não reduza a proteção do cookie para resolver isso.
- Frontend: configure `VITE_API_BASE_URL` com a origem HTTPS da API **antes do build**.
  Se ausente no build, o cliente usa a própria origem; isso exige um proxy `/api` configurado por você.
- Backend: `NODE_ENV=production`, segredo JWT aleatório de pelo menos 64 caracteres, banco e credenciais reais do Cloudinary.
- CORS: liste as origens exatas do frontend, separadas por vírgula, sem curingas ou barra final.
- Deixe `COOKIE_DOMAIN` ausente para restringir o cookie ao host da API.
- `TRUST_PROXY_HOPS` deve refletir o caminho real até o servidor. O proxy deve substituir cabeçalhos de IP
  e o acesso direto à origem deve ser bloqueado. Não copie um número sem conferir a hospedagem.
- Backend: instale, gere o Prisma Client, execute build, aplique migrations e inicie com `npm start`.
  Use um processo persistente, com reinício automático e monitoramento.
- Frontend: publique somente `dist/`, gerado na raiz. Nunca publique a pasta backend como conteúdo estático.
- Vercel: `vercel.json` inclui rotas de SPA e headers. Netlify: `public/_redirects` e `public/_headers`.
  Em outra hospedagem, reproduza os headers e o fallback de SPA.
- O build insere CSP no HTML, restringindo scripts, conexões, fontes e imagens. Novos provedores de imagem precisam
  ser incluídos conscientemente na política de `vite.config.ts`.
- Configure proteção na borda contra bots/ataques volumétricos, alertas de consumo, backup e teste de restauração.
  Os limites no Node.js não substituem a proteção da hospedagem.

Não houve deploy nem teste da configuração real de DNS, TLS, proxy, CDN, banco hospedado ou Cloudinary nesta auditoria.

## Privacidade e manutenção

A política em `/privacidade` descreve o formulário e os recursos externos.
O responsável pelo restaurante deve confirmar identidade, contato, base legal, provedores, prazo de retenção
e atendimento aos titulares antes de publicar. A página, sozinha, não comprova conformidade com a LGPD.

Há uma ferramenta de retenção, com simulação por padrão:

```sh
cd backend
npm run data:retention
```

Após conferir a política e os totais da simulação, o proprietário pode aplicar:

```sh
npm run data:retention -- --apply
```

Os padrões são 90 dias após a data da reserva e 180 dias de auditoria; ajuste as variáveis correspondentes.
**Essa rotina não é executada automaticamente.** Se agendada, deve usar ambiente privado, política aprovada e
prazo de conservação dos backups alinhado. A limpeza automática existente cobre sessões expiradas/revogadas e tentativas antigas.

O F12 mostra código do frontend, URLs públicas, imagens e as requisições do próprio usuário.
O administrador autenticado consegue ver os dados que tem permissão para gerenciar.
A proteção está na API: visitantes sem sessão não podem consultar reservas, auditoria ou operações administrativas.
Senhas, segredo JWT e conexão do banco não pertencem ao frontend.

## Repositório

Versione código, `.env.example`, `package.json`, `package-lock.json`, schema e migrations.
Não versione `.env`, `node_modules`, `dist`, backups, logs, credenciais ou ZIPs.

O `.gitignore` não remove segredos já commitados. Se alguma credencial foi publicada no GitHub ou compartilhada
fora do ambiente privado esperado, revogue/substitua o valor; apagar o arquivo do último commit não invalida a credencial.

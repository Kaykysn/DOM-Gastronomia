# Relatório de consolidação

> Registro histórico da consolidação anterior. Não use este texto como comprovação do estado atual ou guia de publicação. As correções, testes efetivamente executados e pendências desta entrega estão em [AUDITORIA.md](AUDITORIA.md), e as instruções atuais em [README.md](README.md).

## Fontes comparadas

- Projeto completo do Batalhão (`dom-gastronomia(1).zip`), usado como base por possuir o frontend completo, schema detalhado, seed do cardápio e painel administrativo multipágina.
- Backend e frontend corretivo do Claude (`files.zip`), usados como referência para validação de reservas, upload associado ao produto, exclusão remota e tela de troca de senha.

O schema simplificado do Claude não foi copiado por cima do original porque removia campos usados pelo site: slug de produto, nome japonês, preço sob consulta, harmonização, tag, status ativo e ordenação compatível. A migration alternativa também não foi misturada com a migration inicial existente.

## Correções consolidadas

- `/admin/*` conectado por roteamento React real, sem checagem manual de `window.location` e sem `BrowserRouter` duplicado.
- fallback de SPA para atualização direta de rotas administrativas na Vercel.
- criação e edição de produto, preço em centavos, categoria, status, destaque e upload/exclusão de imagem no painel.
- tela de troca de senha adicionada ao painel.
- rota pública por slug corrigida.
- API pública limitada a categorias e produtos ativos.
- parsing explícito de booleanos em query string.
- reservas passadas e segundas-feiras bloqueadas no schema e novamente na regra de negócio.
- enum corrigido para `COMEMORACAO`.
- upload associado diretamente ao produto; endpoint de associação arbitrária removido.
- assinatura WebP completa, UUID criptográfico e Cloudinary obrigatório em produção.
- compensação de arquivo quando o banco falha depois do upload.
- exclusão remota ao remover imagem ou produto.
- sessão administrativa persistida no PostgreSQL, verificada a cada requisição e revogada no logout.
- troca de senha revoga todas as sessões do administrador.
- JWT com algoritmo, issuer e audience explícitos.
- validações Zod adicionadas às mutações administrativas.
- paginação real da auditoria.
- dashboard passou a exibir atividade real e deixou de usar classes Tailwind dinâmicas inválidas.
- fallback estático do cardápio removido; erros da API ficam visíveis.
- destaques carregados da API e placeholder local para produto sem imagem.
- CORS rejeitado retorna 403.
- graceful shutdown aguarda o servidor e o Prisma.
- `.env`, `node_modules` e `dist` não fazem parte do pacote final.

## Validação executada neste ambiente

- `npm ci` do frontend: aprovado em instalação limpa.
- TypeScript, Oxlint e build Vite do frontend: aprovados; o lint mantém avisos não bloqueantes.
- `npm ci` do backend: aprovado em instalação limpa.
- TypeScript, ESLint e build do backend: aprovados; o lint mantém 13 avisos não bloqueantes.
- Vitest do backend: 3 arquivos e 73 testes aprovados.
- Smoke test direto: 8 verificações aprovadas para reserva futura, data passada, segunda-feira, slug, query pública, booleano `false` e WebP falso.
- O `package-lock.json` do backend foi regenerado e a incompatibilidade entre `@eslint/js` 10 e ESLint 9 foi corrigida.

## Ações do proprietário

- Se o JWT secret ou a senha presentes no ZIP anterior eram reais ou reutilizados, troque ambos.
- Crie um `.env` local a partir dos exemplos sem versioná-lo.
- Configure PostgreSQL e Cloudinary.
- Execute migration, seed e testes com uma instalação limpa.
- O consolidado preserva a migration inicial do Batalhão e adiciona uma migration corretiva para o enum e as sessões. Não copie a migration inicial alternativa do Claude.

# Auditoria e correções — DOM Gastronomia

Data: 7 de setembro de 2026.
Base: arquivo `dom-gastronomia-consolidado.zip` enviado pelo proprietário.
Escopo: código do frontend e backend, contratos HTTP, autenticação, validação, uploads, banco, dependências e configuração de publicação.
Não houve deploy, acesso ao banco do proprietário ou uso de credenciais reais.

## Resultado

A causa identificada da tela preta em `/admin` foi corrigida: as rotas internas repetiam o prefixo `/admin`, embora o aplicativo já estivesse montado em `/admin/*`. As rotas filhas agora são relativas. Há testes de renderização, acesso direto, login e navegação, além de mensagens recuperáveis para indisponibilidade da API.

A entrega contém correções verificadas e os testes para reproduzi-las. **Não é uma certificação de segurança nem uma garantia de ausência de falhas.** A liberação para produção ainda depende da verificação do ambiente real descrita ao final.

## Problemas encontrados e tratamento

| Área | Problema / risco observado | Correção |
| --- | --- | --- |
| Admin | Prefixos duplicados nas rotas; falhas de conexão podiam impedir acesso sem orientação clara | Rotas relativas, estado de carregamento, mensagem de erro e nova tentativa; limite de erro no React |
| Sessão no frontend | Resposta antiga da verificação inicial podia sobrescrever um login mais recente | Controle de sequência; sessão expirada retira o usuário da área protegida |
| Produtos | Validadores de atualização atribuídos a endpoints errados | Schema específico para cada operação; filtros interpretados uma vez |
| IDs do catálogo | Validação somente CUID rejeitava IDs legados do seed | IDs legados alfanuméricos com hífen/underscore aceitos, com comprimento limitado |
| Cardápio | Paginação incompatível, cache sem atualização e tratamento incompleto de imagens | Páginas de até 50, invalidação e prazo de cache, busca com atraso, fallback seguro de imagem |
| Login e cookies | Exposição desnecessária de informação no token e necessidade de diferenciar indisponibilidade de sessão inválida | JWT com identificadores mínimos, assinatura restrita, consulta de sessão persistida, cookies protegidos e erros 401/503 distintos |
| Troca de senha | Concorrência entre login e alteração de senha podia emitir sessão com senha desatualizada | Bloqueio transacional e nova conferência do hash; revogação de todas as sessões |
| CSRF / CORS | Operações com cookie precisam de barreira além da interface | Origem exata obrigatória nas mutações administrativas; autenticação aplicada no servidor |
| Tentativas e recursos | Contagem de tentativas sujeita a concorrência; pressão de corpo, conexão e upload | Contador atômico persistente, HMAC do IP, limites por processo, timeouts e limites de payload |
| Logs e respostas | Erros de bibliotecas podem conter consultas, parâmetros e informações privadas | Respostas genéricas; logs HTTP com campos permitidos e redação de dados sensíveis |
| Upload | Assinatura inicial do arquivo não comprova imagem íntegra; metadados e resolução podiam passar | Decodificação com Sharp, limite de pixels, remoção de metadados e conversão para WebP |
| Formulário de imagem | Limite de partes podia rejeitar envio válido de arquivo e legenda | Limite ajustado e testes de arquivo único, legenda, campos repetidos e arquivo extra |
| Armazenamento | Exclusão externa podia falhar depois de remover a referência no banco | Fila persistente de exclusão com novas tentativas; chave antiga preservada literalmente |
| Operações no banco | Risco de alteração parcial e auditoria separada da mudança | Transações para operações relacionadas, validação de preço combinado e reordenação atômica |
| Seed | Reexecução poderia sobrescrever decisões do cliente | Cria registros ausentes e preserva dados existentes; não redefine senha de admin existente |
| Retenção | Prazo configurado sem ferramenta verificável de aplicação | Comando com simulação por padrão e exclusão explícita por prazo, testado com dados fictícios |
| Build público | Publicação acidental de detalhes privados e ausência de verificação de política de scripts | Validação de variáveis VITE, CSP no HTML, headers de hospedagem, sem source maps e verificador de build |
| Dependências | Cadeias antigas de qs e deepmerge-ts apontadas pelo audit | Lockfiles sincronizados; overrides e compatibilidade exercitados por testes e Prisma CLI |

O projeto continua sendo um sistema de um restaurante com papel administrativo único. Não foi transformado em sistema de múltiplos clientes, pagamento ou gestão financeira.

## Validação executada

Ambiente: Linux, Node.js 24.19.0, npm 11.9.0. Os comandos estão documentados para reprodução no computador do proprietário; não houve execução no Windows dele.

| Verificação | Resultado |
| --- | --- |
| Instalação limpa com `npm ci`, frontend e backend | Passou |
| Typecheck, frontend e backend | Passou |
| Lint do frontend | 0 erros; 17 avisos |
| Lint do backend | 0 erros; 7 avisos |
| Testes de frontend | 25 passaram |
| Testes unitários de backend | 89 passaram |
| Testes de integração de backend | 35 passaram |
| Total de testes | **149 passaram** |
| Build do frontend | Passou |
| Build do backend | Passou; testes excluídos da saída de produção |
| Prisma migrations via CLI, duas aplicações no banco descartável | Passou |
| Seed idempotente com preservação de alterações do cliente | Passou |
| CLI de retenção em simulação e aplicação no banco descartável | Passou |
| `npm audit` dos dois projetos | 0 vulnerabilidades conhecidas reportadas nesta consulta |
| Verificador do build público | 13 arquivos; sem referências privadas detectadas, sem source maps; hashes CSP consistentes |

Os avisos de lint restantes dizem respeito a hooks/Fast Refresh, wrappers redundantes e fixtures de testes. Não foram apresentados como “lint sem avisos”. A instalação também emitiu aviso de descontinuação do ESLint 9, ferramenta de desenvolvimento; audit sem vulnerabilidades conhecidas não equivale a manutenção indefinida dessa versão.

As integrações usam HTTP via Supertest e PostgreSQL descartável PGlite em WASM. A CLI oficial do Prisma aplica as migrations. Como o adaptador PGlite compartilha uma sessão SQL, a URL exclusiva dos testes usa modo compatível com pooling para evitar colisões de prepared statements entre processos. Isso não altera a conexão de produção.

### Casos relevantes exercitados

- Acesso direto ao admin sem sessão, login, sessão expirada, backend indisponível, falha no logout e resposta de autenticação atrasada.
- Bloqueio de endpoints administrativos sem sessão; cookie forjado; origem ausente em mutação autenticada.
- Login real, cookie protegido, logout e troca de senha com invalidação das sessões.
- Limite de login em chamadas simultâneas e tentativa de variar X-Forwarded-For com proxy desabilitado.
- Falha fechada quando não é possível persistir o limite de tentativas.
- Edição de IDs antigos, filtros booleanos, preço inconsistente, overflow, campos extras e reordenação inválida.
- Produtos e categorias inativos fora do catálogo público.
- Entradas de injeção tratadas como dados ou rejeitadas; texto HTML do catálogo exibido como texto pelo React.
- JSON inválido, payload excessivo e respostas sem stack trace.
- Reserva pública sem devolver nome/telefone na resposta; alteração de status auditada.
- Imagens falsas, truncadas, SVG, excesso de tamanho/resolução, metadados, arquivo extra e limite por produto.
- PNG válido convertido em WebP; falha do provedor seguida de nova tentativa de exclusão; ID antigo com extensão enviado sem normalização.
- Simulação de retenção preservando todos os registros; aplicação removendo somente os antigos.

Esses testes cobrem regressões e cenários concretos. Não constituem varredura exaustiva de todas as entradas nem teste volumétrico de capacidade.

## F12 e informações privadas

O arquivo original incluía `backend/.env`. Ele foi excluído da entrega corrigida. Somente exemplos de configuração acompanham o código.

Foi feita comparação privada dos valores de conexão e segredo JWT encontrados no arquivo original com o código da entrega e o build público. Não foram encontradas cópias exatas desses valores nesses arquivos. Os valores não foram reproduzidos no relatório, usados nos testes nem enviados ao banco.

Se esses valores forem reais ou reutilizados, substitua-os antes da publicação, pois estiveram incluídos em um pacote compartilhado. Não há evidência nesta auditoria de que tenham sido publicados abertamente. Histórico de Git remoto não foi inspecionado.

O navegador sempre permite inspecionar JavaScript, HTML, URLs públicas e requisições feitas pelo próprio usuário. O admin autenticado vê os dados que está autorizado a gerenciar. Cookie HttpOnly impede leitura por JavaScript, mas o próprio dono da sessão pode inspecionar o cookie nas ferramentas do navegador.

A defesa é manter segredos no backend e exigir autorização na API. Ocultar F12 ou ofuscar o frontend não é uma barreira de segurança. Não foram incluídas credenciais de banco, chaves privadas do Cloudinary ou segredo JWT no build entregue para validação.

## O que ainda precisa ser validado antes de publicar

1. **Navegador real:** abrir o site e `/admin`, atualizar diretamente as rotas, entrar/sair, editar produto, consultar reservas e verificar celular. Os testes React/DOM passaram, mas o navegador desta execução bloqueou a conexão ao servidor local com `ERR_BLOCKED_BY_CLIENT`; não houve inspeção visual completa nem teste de cookies no navegador real.
2. **Cloudinary real:** enviar PNG/JPEG/WebP, verificar exibição e Content-Type, excluir no painel e conferir a remoção no provedor após processamento da fila. Os testes usaram armazenamento de teste, sem suas credenciais.
3. **Banco hospedado:** backup, aplicação das migrations pendentes, seed apenas se necessário e fluxo completo de reserva → admin → confirmação. O banco do proprietário não foi acessado.
4. **HTTPS, domínio e proxy:** validar origem exata, cookies Secure/Strict, bloqueio de acesso direto ao backend, quantidade correta de proxies confiáveis, fallback de SPA e headers efetivamente servidos.
5. **Disponibilidade:** configurar proteção de borda, limites de consumo, monitoramento, reinício e alertas. Limites na aplicação reduzem abuso, mas não tornam um servidor imune a DDoS ou a tráfego distribuído.
6. **Backups e privacidade:** testar restauração; confirmar política, identidade/contato do responsável, prazos e tratamento de solicitações dos titulares. A rotina de retenção é manual até ser agendada conscientemente.
7. **Conteúdo comercial:** revisar fotos autorizadas, preços, horários, contatos, disponibilidade e textos antes da apresentação pública.

Se a associação de uma imagem falhar e, simultaneamente, o provedor e o banco estiverem indisponíveis, a compensação pode deixar um arquivo órfão. A fila reduz esse risco em falhas comuns, mas a conferência periódica do armazenamento continua recomendada.

## Atualização sem apagar dados

Siga o README. Extraia em pasta nova, preserve seus ambientes privados, use `npm ci` em ambos os projetos, execute `npm run check` e aplique migrations pendentes após backup.

A nova migration apenas adiciona tabelas. As anteriores foram mantidas. Não use `migrate reset`, não apague o banco e não renomeie chaves antigas de imagem para “padronizar” a extensão.

A entrega exclui dependências instaladas, builds gerados, logs de trabalho e arquivos de ambiente reais. Mantenha os dois `package-lock.json`, os testes e as migrations.

## Referências técnicas consultadas

- React Router: https://reactrouter.com/start/declarative/routing
- OWASP Logging Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html
- Cloudinary Upload API: https://cloudinary.com/documentation/image_upload_api_reference
- Vite Plugin API: https://vite.dev/guide/api-plugin
- Prisma PostgreSQL v6: https://www.prisma.io/docs/orm/v6/overview/databases/postgresql
- PGlite socket: https://pglite.dev/docs/pglite-socket
- Advisory deepmerge-ts: https://github.com/advisories/GHSA-ggr8-5vv4-36mx
- LGPD: https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm

As referências orientam a implementação; os resultados de testes acima vêm da execução local desta entrega.


# Backend DOM Gastronomia

As instruções atualizadas de instalação, ambiente, teste e publicação estão no [README principal](../README.md).
O relatório de achados e limitações está em [AUDITORIA.md](../AUDITORIA.md).

## Rotas públicas
- GET /health/live
- GET /health/ready
- GET /api/menu/categories
- GET /api/menu/products — pageSize até 50; filtros category, search e featured.
- GET /api/menu/products/:slug
- POST /api/reservations — cria solicitação pendente; não confirma mesa automaticamente.

## Rotas administrativas
- POST /api/admin/auth/login
- GET /api/admin/auth/me
- POST /api/admin/auth/logout
- POST /api/admin/auth/change-password
- GET/PATCH /api/admin/reservations/:id e GET /api/admin/reservations
- GET/POST /api/admin/categories; GET/PATCH/DELETE /api/admin/categories/:id
- PATCH /api/admin/categories/:id/active; POST /api/admin/categories/reorder
- GET/POST /api/admin/products; GET/PATCH/DELETE /api/admin/products/:id
- PATCH /api/admin/products/:id/active, /featured, /price, /category
- POST /api/admin/products/reorder
- POST /api/admin/products/:id/images — multipart: file e altText opcional
- PATCH/DELETE /api/admin/images/:id
- POST /api/admin/images/reorder
- GET /api/admin/audit/logs e /api/admin/audit/logs/:entityType/:entityId

Todas as operações privadas exigem sessão válida; mutações exigem Origin autorizado.
O login também exige Origin. CORS não substitui autenticação.
Validações ficam em src/validation/schemas.ts. Dados de auditoria e mutações são gravados na mesma transação.

## Operação
- Banco PostgreSQL com migrations aplicadas; não usar db push ou migrate reset no banco do cliente.
- Cloudinary para uploads reais. Mock somente em NODE_ENV=test.
- Tarefas de exclusão de imagens são persistentes e processadas a cada minuto pelo servidor.
- Configure proxy real, HTTPS, backup, alertas e política de retenção conforme README principal.

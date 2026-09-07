-- Corrige o nome canônico preservando reservas existentes.
ALTER TYPE "ExperienceType" RENAME VALUE 'COMMEMORACAO' TO 'COMEMORACAO';

-- Sessões administrativas persistentes e revogáveis.
CREATE TABLE "admin_sessions" (
    "id" TEXT NOT NULL,
    "adminId" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "revokedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "admin_sessions_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "admin_sessions_adminId_idx" ON "admin_sessions"("adminId");
CREATE INDEX "admin_sessions_expiresAt_idx" ON "admin_sessions"("expiresAt");

ALTER TABLE "admin_sessions"
ADD CONSTRAINT "admin_sessions_adminId_fkey"
FOREIGN KEY ("adminId") REFERENCES "admins"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

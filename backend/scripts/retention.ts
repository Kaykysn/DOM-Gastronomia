import 'dotenv/config';
import { prisma } from '../src/lib/prisma.js';
import { env } from '../src/config/env.js';

async function main() {
  const reservationCutoff = new Date(Date.now() - env.RESERVATION_RETENTION_DAYS * 86_400_000).toISOString().slice(0, 10);
  const auditCutoff = new Date(Date.now() - env.AUDIT_RETENTION_DAYS * 86_400_000);
  const whereReservations = { date: { lt: reservationCutoff } };
  const whereAudit = { createdAt: { lt: auditCutoff } };
  const reservations = await prisma.reservation.count({ where: whereReservations });
  const auditLogs = await prisma.auditLog.count({ where: whereAudit });
  console.log(JSON.stringify({ mode: process.argv.includes('--apply') ? 'apply' : 'dry-run', reservations, auditLogs }));
  if (!process.argv.includes('--apply')) {
    console.log('Simulação: nenhum registro alterado. Confirme a política e eventuais obrigações de conservação antes de usar --apply.');
    return;
  }
  await prisma.$transaction([
    prisma.reservation.deleteMany({ where: whereReservations }),
    prisma.auditLog.deleteMany({ where: whereAudit }),
  ]);
  console.log('Retenção aplicada. Backups seguem a política do provedor e devem ter prazo próprio.');
}
main().catch((error: unknown) => {
  const candidate = error && typeof error === 'object'
    ? ('code' in error ? error.code : 'errorCode' in error ? error.errorCode : undefined) : undefined;
  const code = typeof candidate === 'string' && /^P\d{4}$/.test(candidate) ? candidate : 'interno';
  const kind = error instanceof TypeError ? 'TypeError' : error instanceof RangeError ? 'RangeError'
    : error instanceof Error && /^PrismaClient[A-Za-z]+Error$/.test(error.name) ? error.name : 'Error';
  console.error('Falha na rotina de retenção. Confira configuração e conexão. Código: ' + code + ' (' + kind + ')');
  process.exitCode = 1;
})
  .finally(() => prisma.$disconnect());

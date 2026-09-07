import { prisma } from '../lib/prisma.js';
import { deleteImage } from './uploadService.js';
import { logger } from '../lib/logger.js';

let running = false;
export async function processStorageDeletions(): Promise<void> {
  if (running) return;
  running = true;
  try {
    const tasks = await prisma.storageDeletion.findMany({
      where: { nextAttemptAt: { lte: new Date() } }, orderBy: { createdAt: 'asc' }, take: 10,
    });
    for (const task of tasks) {
      try {
        // Um asset que ainda está associado a algum produto não deve ser excluído.
        if (await prisma.productImage.count({ where: { storageKey: task.storageKey } })) {
          await prisma.storageDeletion.deleteMany({ where: { storageKey: task.storageKey } });
          continue;
        }
        await deleteImage(task.storageKey);
        await prisma.storageDeletion.deleteMany({ where: { storageKey: task.storageKey } });
      } catch {
        await prisma.storageDeletion.updateMany({ where: { storageKey: task.storageKey }, data: {
          attempts: { increment: 1 },
          nextAttemptAt: new Date(Date.now() + Math.min(3_600_000, 60_000 * 2 ** Math.min(task.attempts, 6))),
        } });
        logger.warn('Exclusão no armazenamento pendente; haverá nova tentativa');
      }
    }
  } finally { running = false; }
}

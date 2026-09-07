import { prisma } from '../lib/prisma.js';
import type { CreateReservationInput } from '../validation/schemas.js';
import type { ReservationStatus } from '@prisma/client';
import { mapExperienceToEnum, validateReservation } from '../utils/reservationRules.js';
import { AppError } from '../middleware/errorHandler.js';

export async function createReservation(input: CreateReservationInput) {
  const validation = validateReservation(input);
  if (!validation.valid) {
    throw new AppError(400, validation.errors[0] ?? 'Reserva inválida.');
  }
  return prisma.reservation.create({
    data: {
      name: input.name,
      phone: input.phone,
      date: input.date,
      time: input.time,
      guests: input.guests,
      experience: mapExperienceToEnum(input.experience),
      notes: input.notes,
    },
  });
}

interface ListParams {
  status?: ReservationStatus;
  date?: string;
  page: number;
  pageSize: number;
}

export async function listReservations(params: ListParams) {
  const where = {
    ...(params.status ? { status: params.status } : {}),
    ...(params.date ? { date: params.date } : {}),
  };

  const [items, total] = await Promise.all([
    prisma.reservation.findMany({
      where,
      orderBy: [{ date: 'desc' }, { time: 'desc' }],
      skip: (params.page - 1) * params.pageSize,
      take: params.pageSize,
    }),
    prisma.reservation.count({ where }),
  ]);

  return { items, total, page: params.page, pageSize: params.pageSize };
}

export async function getReservationById(id: string) {
  return prisma.reservation.findUnique({ where: { id } });
}

export async function updateReservationStatus(id: string, status: ReservationStatus, adminId: string) {
  const existing = await prisma.reservation.findUnique({ where: { id } });
  if (!existing) {
    return null;
  }

  return prisma.$transaction(async tx => {
    const updated = await tx.reservation.update({ where: { id }, data: { status, handledByAdminId: adminId } });
    await tx.auditLog.create({ data: { adminId, action: 'UPDATE_STATUS', entityType: 'Reservation',
      entityId: id, metadata: { status } } });
    return updated;
  });
}

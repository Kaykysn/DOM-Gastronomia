import type { Request, Response } from 'express';
import * as reservationService from '../services/reservationService.js';
import type { CreateReservationInput, updateReservationStatusSchema, listReservationsQuerySchema } from '../validation/schemas.js';
import type { z } from 'zod';

export async function createReservationHandler(req: Request, res: Response): Promise<void> {
  const input = req.body as CreateReservationInput;
  const reservation = await reservationService.createReservation(input);

  // Resposta enxuta — não devolve campos internos desnecessários.
  res.status(201).json({
    id: reservation.id,
    status: reservation.status,
    message: 'Solicitação de reserva registrada. Nossa equipe entrará em contato para confirmar.',
  });
}

export async function listReservationsHandler(req: Request, res: Response): Promise<void> {
  const query = req.query as unknown as z.infer<typeof listReservationsQuerySchema>;
  const result = await reservationService.listReservations(query);
  res.status(200).json(result);
}

export async function getReservationHandler(req: Request, res: Response): Promise<void> {
  const { id } = req.params as { id: string };
  const reservation = await reservationService.getReservationById(id);

  if (!reservation) {
    res.status(404).json({ error: 'Reserva não encontrada.' });
    return;
  }

  res.status(200).json(reservation);
}

export async function updateReservationStatusHandler(req: Request, res: Response): Promise<void> {
  const { id } = req.params as { id: string };
  const { status } = req.body as z.infer<typeof updateReservationStatusSchema>;

  // req.admin vem só do token verificado no servidor (requireAuth) — nunca
  // de um campo enviado pelo cliente.
  const adminId = req.admin!.sub;

  const updated = await reservationService.updateReservationStatus(id, status, adminId);

  if (!updated) {
    res.status(404).json({ error: 'Reserva não encontrada.' });
    return;
  }

  res.status(200).json(updated);
}

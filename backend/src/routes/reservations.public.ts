import { Router } from 'express';
import { validate } from '../middleware/validate.js';
import { rateLimit } from '../middleware/rateLimit.js';
import { createReservationSchema } from '../validation/schemas.js';
import { createReservationHandler } from '../controllers/reservationController.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

// Pública, mas com rate limit (5 tentativas a cada 10 minutos por IP) e
// validação server-side completa — nunca confia no que o frontend já validou.
router.post(
  '/',
  rateLimit({ keyPrefix: 'reservation', windowMs: 10 * 60 * 1000, max: 5 }),
  validate(createReservationSchema, 'body'),
  asyncHandler(createReservationHandler),
);

export default router;

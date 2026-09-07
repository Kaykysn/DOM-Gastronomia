import type { NextFunction, Request, Response } from 'express';

type AsyncHandler = (req: Request, res: Response, next: NextFunction) => Promise<void>;

// Sem isso, um erro dentro de um handler async "some" (unhandled rejection)
// em vez de cair no errorHandler central.
export function asyncHandler(fn: AsyncHandler): AsyncHandler {
  return (req: Request, res: Response, next: NextFunction): Promise<void> => {
    return fn(req, res, next).catch(next);
  };
}
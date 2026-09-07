import multer from 'multer';
import { AppError } from './errorHandler.js';
import type { NextFunction, Request, Response } from 'express';

// Configuração do multer para upload em memória (não salva em disco)
const storage = multer.memoryStorage();

// Filtro de arquivo: valida MIME type básico
const fileFilter = (_req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback): void => {
  const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp'];
  
  if (!allowedMimeTypes.includes(file.mimetype)) {
    cb(new AppError(400, 'Tipo de arquivo não permitido. Use JPEG, PNG ou WebP.'));
    return;
  }
  
  cb(null, true);
};

// Limites
const limits = {
  fileSize: 5 * 1024 * 1024, // 5MB
  files: 1,
  fields: 1,
  fieldSize: 1000,
  fieldNameSize: 50,
  // Busboy sinaliza o limite ao alcançar a fronteira; files/fields seguem em 1.
  parts: 3,
};

export const upload = multer({
  storage,
  fileFilter,
  limits,
});

let uploadsInFlight = 0;
export function limitConcurrentUploads(_req: Request, res: Response, next: NextFunction): void {
  if (uploadsInFlight >= 2) {
    res.setHeader('Retry-After', '5');
    res.status(429).json({ error: 'Há uploads em andamento. Aguarde alguns segundos.' });
    return;
  }
  uploadsInFlight++;
  res.once('close', () => { uploadsInFlight--; });
  next();
}

// Middleware para tratar erros do multer
export function handleMulterError(err: Error, _req: Request, res: Response, next: NextFunction): void {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      res.status(400).json({ error: 'Arquivo excede o tamanho máximo de 5MB.' });
      return;
    }
    if (err.code === 'LIMIT_FILE_COUNT') {
      res.status(400).json({ error: 'Apenas um arquivo por vez.' });
      return;
    }
    if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      res.status(400).json({ error: 'Campo de arquivo inesperado. Use o campo "file".' });
      return;
    }
    res.status(400).json({ error: 'Formulário de upload inválido ou excede os limites permitidos.' });
    return;
  }
  
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }
  
  next(err);
}

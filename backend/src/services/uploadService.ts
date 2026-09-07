import { randomUUID } from 'node:crypto';
import { v2 as cloudinary } from 'cloudinary';
import sharp from 'sharp';
import { env } from '../config/env.js';
import { AppError } from '../middleware/errorHandler.js';

export interface UploadResult {
  storageKey: string; url: string; width: number; height: number; format: string; sizeBytes: number;
}
export interface StorageProvider {
  upload(file: Buffer, options: UploadOptions): Promise<UploadResult>;
  delete(storageKey: string): Promise<void>;
  getUrl(storageKey: string): string;
}
export interface UploadOptions {
  folder?: string; publicId?: string; maxWidth?: number; maxHeight?: number;
  quality?: number; format?: 'webp' | 'jpeg' | 'png'; altText?: string;
}
const signatures: Record<string, number[]> = {
  'image/jpeg': [255, 216, 255],
  'image/png': [137, 80, 78, 71, 13, 10, 26, 10],
  'image/webp': [82, 73, 70, 70],
};
export function validateFile(buffer: Buffer, originalName: string, mimeType: string): { valid: boolean; error?: string } {
  if (!buffer.length || buffer.length > 5 * 1024 * 1024) {
    return { valid: false, error: 'Envie uma imagem não vazia de até 5MB.' };
  }
  const extensions: Record<string, string[]> = {
    'image/jpeg': ['jpg', 'jpeg'], 'image/png': ['png'], 'image/webp': ['webp'],
  };
  const ext = originalName.split('.').pop()?.toLowerCase() ?? '';
  const magic = signatures[mimeType];
  if (!extensions[mimeType]?.includes(ext) || !magic || buffer.length < magic.length ||
      !magic.every((byte, index) => buffer[index] === byte)) {
    return { valid: false, error: 'Conteúdo, extensão ou tipo inválido. Use JPEG, PNG ou WebP.' };
  }
  if (mimeType === 'image/webp' && (buffer.length < 12 || buffer.subarray(8, 12).toString('ascii') !== 'WEBP')) {
    return { valid: false, error: 'Conteúdo WebP inválido.' };
  }
  return { valid: true };
}
export function generateStorageKey(_originalName: string): string {
  return 'products/' + randomUUID();
}

// Dublê exclusivo dos testes: nunca cria uploads fictícios em desenvolvimento/produção.
export class MockStorageProvider implements StorageProvider {
  private uploads = new Map<string, Buffer>();
  async upload(file: Buffer, options: UploadOptions): Promise<UploadResult> {
    const storageKey = options.publicId ?? generateStorageKey('image.webp');
    this.uploads.set(storageKey, file);
    const metadata = await sharp(file).metadata();
    return { storageKey, url: this.getUrl(storageKey), width: metadata.width ?? 1,
      height: metadata.height ?? 1, format: 'webp', sizeBytes: file.length };
  }
  async delete(storageKey: string) { this.uploads.delete(storageKey); }
  getUrl(storageKey: string) { return 'https://images.example.invalid/' + storageKey + '.webp'; }
  getBuffer(storageKey: string) { return this.uploads.get(storageKey); }
}
export class CloudinaryStorageProvider implements StorageProvider {
  constructor() {
    cloudinary.config({ cloud_name: env.CLOUDINARY_CLOUD_NAME, api_key: env.CLOUDINARY_API_KEY,
      api_secret: env.CLOUDINARY_API_SECRET, secure: true, timeout: 40_000 });
  }
  async upload(file: Buffer, options: UploadOptions): Promise<UploadResult> {
    return new Promise((resolve, reject) => {
      const fail = () => reject(new AppError(502, 'Não foi possível armazenar a imagem. Tente novamente.'));
      const stream = cloudinary.uploader.upload_stream({
        folder: options.folder ?? 'dom-gastronomia',
        public_id: options.publicId,
        resource_type: 'image',
        format: 'webp',
        overwrite: false,
        timeout: 40_000,
        context: options.altText ? { alt: options.altText } : undefined,
      }, (error, result) => {
        if (error || !result || !result.public_id || !result.secure_url.startsWith('https://') || result.format !== 'webp') {
          fail(); return;
        }
        // Preserve exatamente os identificadores e a URL devolvidos pelo provedor.
        resolve({ storageKey: result.public_id, url: result.secure_url, width: result.width,
          height: result.height, format: result.format, sizeBytes: result.bytes });
      });
      stream.on('error', fail);
      stream.end(file);
    });
  }
  async delete(storageKey: string): Promise<void> {
    try {
      // SDK aplica options.timeout no HTTP; o tipo de destroy omite essa opção.
      const options = { resource_type: 'image' as const, invalidate: true, timeout: 40_000 };
      const result: { result?: string } = await cloudinary.uploader.destroy(storageKey, options);
      if (!['ok', 'not found'].includes(result.result ?? '')) throw new Error('Delete failed');
    } catch {
      throw new AppError(502, 'Não foi possível remover a imagem do armazenamento. Tente novamente.');
    }
  }
  getUrl(storageKey: string) { return cloudinary.url(storageKey, { secure: true, resource_type: 'image' }); }
}
let provider: StorageProvider | undefined;
export function getStorageProvider(): StorageProvider {
  if (provider) return provider;
  if (env.NODE_ENV === 'test' && env.UPLOAD_PROVIDER === 'mock') return provider = new MockStorageProvider();
  if (env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET) {
    return provider = new CloudinaryStorageProvider();
  }
  throw new AppError(503, 'Upload indisponível. Entre em contato com o responsável pelo site.');
}
export async function uploadImage(file: Buffer, originalName: string, mimeType: string, options: UploadOptions = {}): Promise<UploadResult> {
  const validation = validateFile(file, originalName, mimeType);
  if (!validation.valid) throw new AppError(400, validation.error ?? 'Imagem inválida.');
  let processed: Buffer;
  try {
    const image = sharp(file, { limitInputPixels: 20_000_000, failOn: 'warning' });
    const metadata = await image.metadata();
    if (!['jpeg', 'png', 'webp'].includes(metadata.format ?? '') || (metadata.pages ?? 1) > 1) {
      throw new Error('Unsupported image');
    }
    // Decodificação real rejeita arquivos truncados; reencode remove EXIF/GPS e anexos.
    processed = await image.rotate().resize({ width: 1920, height: 1920, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 82 }).toBuffer();
  } catch {
    throw new AppError(400, 'Imagem inválida, animada ou maior que 20 megapixels.');
  }
  return getStorageProvider().upload(processed, { ...options, publicId: generateStorageKey(originalName), format: 'webp' });
}
export async function deleteImage(storageKey: string): Promise<void> {
  // Não remover ".jpg" de IDs antigos: o identificador é literal.
  return getStorageProvider().delete(storageKey);
}

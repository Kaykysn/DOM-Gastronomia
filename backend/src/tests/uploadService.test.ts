import { describe, it, expect } from 'vitest';
import { generateStorageKey, validateFile, uploadImage, getStorageProvider, MockStorageProvider } from '../services/uploadService.js';
import sharp from 'sharp';

describe('uploadService', () => {
  it('recusa arquivo vazio, assinatura truncada e MIME divergente', () => {
    expect(validateFile(Buffer.alloc(0), 'a.jpg', 'image/jpeg').valid).toBe(false);
    expect(validateFile(Buffer.from([0xff]), 'a.jpg', 'image/jpeg').valid).toBe(false);
    expect(validateFile(Buffer.from([0xff, 0xd8, 0xff]), 'a.png', 'image/png').valid).toBe(false);
  });
  it('remove EXIF e entrega bytes WebP de imagem válida', async () => {
    const jpeg = await sharp({ create: { width: 16, height: 8, channels: 3, background: 'red' } })
      .withMetadata().jpeg().toBuffer();
    expect((await sharp(jpeg).metadata()).exif).toBeDefined();
    const result = await uploadImage(jpeg, 'photo.jpg', 'image/jpeg');
    const provider = getStorageProvider() as MockStorageProvider;
    const bytes = provider.getBuffer(result.storageKey)!;
    const metadata = await sharp(bytes).metadata();
    expect(metadata.format).toBe('webp'); expect(metadata.exif).toBeUndefined();
  });
  it('rejeita imagem acima do limite de pixels', async () => {
    const png = await sharp({ create: { width: 5000, height: 5000, channels: 3, background: 'white' } }).png().toBuffer();
    await expect(uploadImage(png, 'large.png', 'image/png')).rejects.toThrow('20 megapixels');
  });
  describe('generateStorageKey', () => {
    it('should generate a key without file extension', () => {
      const key = generateStorageKey('image.jpg');
      expect(key).toMatch(/^products\/[0-9a-f-]+$/);
      expect(key).not.toContain('.');
    });

    it('should generate a key without file extension for PNG', () => {
      const key = generateStorageKey('image.png');
      expect(key).toMatch(/^products\/[0-9a-f-]+$/);
      expect(key).not.toContain('.');
    });

    it('should generate a key without file extension for WebP', () => {
      const key = generateStorageKey('image.webp');
      expect(key).toMatch(/^products\/[0-9a-f-]+$/);
      expect(key).not.toContain('.');
    });

    it('should generate a key without file extension for JPEG', () => {
      const key = generateStorageKey('image.jpeg');
      expect(key).toMatch(/^products\/[0-9a-f-]+$/);
      expect(key).not.toContain('.');
    });

    it('should generate unique keys for different calls', () => {
      const key1 = generateStorageKey('image.jpg');
      const key2 = generateStorageKey('image.jpg');
      expect(key1).not.toBe(key2);
    });

    it('should generate unique keys for different filenames', () => {
      const key1 = generateStorageKey('photo.jpg');
      const key2 = generateStorageKey('image.png');
      expect(key1).not.toBe(key2);
    });

    it('should always prefix with products/', () => {
      const key = generateStorageKey('anything.jpg');
      expect(key).toMatch(/^products\//);
    });
  });
});

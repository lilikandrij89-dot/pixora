import jwt from "jsonwebtoken";

export interface DownloadTokenPayload {
  galleryId: string;
  photoIds?: string[];
  allowedUntil: number; // timestamp (exp)
}

const JWT_SECRET = process.env.JWT_SECRET || "default_fallback_secret_for_dev";

/**
 * Генерирует подписанный токен для скачивания архива галереи
 */
export function generateDownloadToken(
  galleryId: string,
  photoIds?: string[],
  expiresInSeconds = 7200
): string {
  const payload = {
    galleryId,
    photoIds,
  };

  // jsonwebtoken автоматически добавляет поле `exp` (allowedUntil) при передаче expiresIn
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: expiresInSeconds,
  });
}

/**
 * Верифицирует токен скачивания архива и возвращает payload
 */
export function verifyDownloadToken(token: string): DownloadTokenPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    return {
      galleryId: decoded.galleryId,
      photoIds: decoded.photoIds,
      allowedUntil: decoded.exp,
    };
  } catch (err) {
    // В случае истечения времени или неверной подписи вернём null
    return null;
  }
}

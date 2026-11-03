import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { Readable } from "stream";

// ─────────────────────────────────────────────────────────────────────────────
// Config helpers
// ─────────────────────────────────────────────────────────────────────────────

function requireEnv(key: string): string {
  const val = process.env[key];
  if (!val) throw new Error(`Переменная окружения ${key} не задана`);
  return val;
}

// ─────────────────────────────────────────────────────────────────────────────
// S3 Client Singleton
// ─────────────────────────────────────────────────────────────────────────────

export const s3Client = new S3Client({
  endpoint: requireEnv("S3_ENDPOINT"),
  region: process.env.S3_REGION ?? "auto",
  credentials: {
    accessKeyId: requireEnv("S3_ACCESS_KEY_ID"),
    secretAccessKey: requireEnv("S3_SECRET_ACCESS_KEY"),
  },
  // Cloudflare R2 требует path-style: bucket в пути, не в hostname
  forcePathStyle: false,
});

const BUCKET = (): string => requireEnv("S3_BUCKET_NAME");

// ─────────────────────────────────────────────────────────────────────────────
// Presigned URLs
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Генерирует presigned URL для загрузки файла клиентом напрямую в S3/R2.
 * Ограничивает тип файла через ContentType — сервер не принимает другие MIME.
 *
 * @param key      - Путь объекта в бакете (e.g., "galleries/xxx/masters/yyy.jpg")
 * @param mimeType - MIME-тип, который клиент обязан передать в заголовке Content-Type
 * @param expiresIn - TTL URL в секундах (по умолчанию 1 час)
 */
export async function getPresignedUploadUrl(
  key: string,
  mimeType: string,
  expiresIn = 3600
): Promise<string> {
  const command = new PutObjectCommand({
    Bucket: BUCKET(),
    Key: key,
    ContentType: mimeType,
  });

  return getSignedUrl(s3Client, command, { expiresIn });
}

/**
 * Генерирует presigned URL для скачивания файла с принудительным
 * заголовком Content-Disposition: attachment, что инициирует загрузку браузером.
 *
 * @param key      - Путь объекта в бакете
 * @param filename - Имя файла, которое увидит пользователь при скачивании
 * @param expiresIn - TTL URL в секундах (по умолчанию 1 час)
 */
export async function getPresignedDownloadUrl(
  key: string,
  filename: string,
  expiresIn = 3600
): Promise<string> {
  // RFC 5987 кодирование для поддержки Unicode-символов в имени файла
  const encodedFilename = encodeURIComponent(filename).replace(/'/g, "%27");

  const command = new GetObjectCommand({
    Bucket: BUCKET(),
    Key: key,
    ResponseContentDisposition: `attachment; filename="${filename}"; filename*=UTF-8''${encodedFilename}`,
  });

  return getSignedUrl(s3Client, command, { expiresIn });
}

// ─────────────────────────────────────────────────────────────────────────────
// Object Operations
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Удаляет объект из S3/R2 по ключу.
 * Не бросает ошибку если объект уже не существует (идемпотентная операция).
 */
export async function deleteS3Object(key: string): Promise<void> {
  const command = new DeleteObjectCommand({
    Bucket: BUCKET(),
    Key: key,
  });
  await s3Client.send(command);
}

/**
 * Загружает объект из S3/R2 и возвращает его содержимое как Buffer.
 * Используется для передачи исходника в Sharp на сервере.
 *
 * @throws ApiError-совместимая ошибка при отсутствии объекта
 */
export async function getS3ObjectBuffer(key: string): Promise<Buffer> {
  const command = new GetObjectCommand({
    Bucket: BUCKET(),
    Key: key,
  });

  const response = await s3Client.send(command);

  if (!response.Body) {
    throw new Error(`S3 объект не найден или тело ответа пустое: ${key}`);
  }

  // AWS SDK v3 возвращает ReadableStream (web) или Readable (node) в зависимости от окружения.
  // Унифицируем через поточное чтение.
  return streamToBuffer(response.Body as Readable);
}

/**
 * Загружает Buffer как объект в S3/R2 с указанным ключом и MIME-типом.
 * Используется для записи результатов обработки Sharp.
 */
export async function uploadBufferToS3(
  buffer: Buffer,
  key: string,
  contentType: string
): Promise<void> {
  const command = new PutObjectCommand({
    Bucket: BUCKET(),
    Key: key,
    Body: buffer,
    ContentType: contentType,
    ContentLength: buffer.byteLength,
    CacheControl: "public, max-age=31536000, immutable",
  });

  await s3Client.send(command);
}

/**
 * Возвращает Node.js Readable stream объекта из S3/R2.
 * Используется для потокового скачивания файлов (ZIP-архив).
 */
export async function getS3ObjectNodeStream(key: string): Promise<Readable> {
  const command = new GetObjectCommand({
    Bucket: BUCKET(),
    Key: key,
  });

  const response = await s3Client.send(command);

  if (!response.Body) {
    throw new Error(`S3 объект не найден или тело ответа пустое: ${key}`);
  }

  // В Node.js окружении AWS SDK v3 возвращает response.Body как IncomingMessage, 
  // который является Readable stream.
  return response.Body as Readable;
}


// ─────────────────────────────────────────────────────────────────────────────
// Internal Helpers
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Преобразует Node.js Readable stream в Buffer.
 * Работает как с Node Readable, так и с Web ReadableStream.
 */
async function streamToBuffer(stream: Readable | ReadableStream): Promise<Buffer> {
  // Web ReadableStream (Edge Runtime / некоторые версии SDK)
  if (typeof (stream as ReadableStream).getReader === "function") {
    const reader = (stream as ReadableStream<Uint8Array>).getReader();
    const chunks: Uint8Array[] = [];

    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) chunks.push(value);
    }

    return Buffer.concat(chunks);
  }

  // Node.js Readable stream
  return new Promise<Buffer>((resolve, reject) => {
    const chunks: Buffer[] = [];
    (stream as Readable).on("data", (chunk: Buffer) => chunks.push(chunk));
    (stream as Readable).on("end", () => resolve(Buffer.concat(chunks)));
    (stream as Readable).on("error", reject);
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// Public URL helper (CDN)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Возвращает публичный CDN-URL объекта если S3_PUBLIC_DOMAIN задан,
 * иначе null (нужно использовать presigned URL).
 */
export function getPublicUrl(key: string): string | null {
  const domain = process.env.S3_PUBLIC_DOMAIN;
  if (!domain) return null;
  return `${domain}/${key}`;
}

export async function getPresignedViewUrl(key: string, expiresIn = 604800): Promise<string> {
  const command = new GetObjectCommand({
    Bucket: BUCKET(),
    Key: key,
    ResponseCacheControl: "public, max-age=31536000, immutable",
  });
  return getSignedUrl(s3Client, command, { expiresIn });
}

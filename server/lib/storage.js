/**
 * Cloudflare R2 object storage client (S3-compatible API).
 *
 * Configures AWS SDK v3 for Cloudflare R2 compatibility (disabling automatic
 * CRC32 request/response checksums introduced in @aws-sdk/client-s3 >= 3.729)
 * and provides safe buffer/stream helpers with structured diagnostics.
 */
import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
} from '@aws-sdk/client-s3';

let s3ClientInstance = null;

function envTrim(name) {
  return String(process.env[name] || '').trim();
}

export function isR2Configured() {
  return Boolean(
    envTrim('R2_ACCOUNT_ID') &&
    envTrim('R2_ACCESS_KEY_ID') &&
    envTrim('R2_SECRET_ACCESS_KEY') &&
    envTrim('R2_BUCKET_NAME')
  );
}

export function isR2NotFoundError(err) {
  if (!err) return false;
  const code = String(err.name || err.Code || err.code || '');
  const status = err.$metadata?.httpStatusCode;
  return code === 'NoSuchKey' || code === 'NotFound' || status === 404;
}

function resolveR2Endpoint() {
  const raw = envTrim('R2_ACCOUNT_ID');
  if (/^https?:\/\//i.test(raw)) {
    const parsed = new URL(raw);
    return `${parsed.protocol}//${parsed.host}`;
  }
  const match = raw.match(/([a-f0-9]{32})/i);
  const accountId = match ? match[1] : raw;
  return `https://${accountId}.r2.cloudflarestorage.com`;
}

function wrapR2Error(op, key, err) {
  if (isR2NotFoundError(err)) return err;
  const code = err?.Code || err?.name || err?.code || 'R2Error';
  const httpStatus = err?.$metadata?.httpStatusCode || null;
  console.error(`[r2] ${op} failed for "${key}" (${code}${httpStatus ? ` HTTP ${httpStatus}` : ''}):`, err?.message || err);
  const wrapped = new Error(`Cloudflare R2 ${op} failed (${code})`);
  wrapped.status = httpStatus === 403 || httpStatus === 401 ? 502 : 503;
  wrapped.code = code;
  wrapped.cause = err;
  return wrapped;
}

export function getR2Client() {
  if (!isR2Configured()) {
    throw new Error('Cloudflare R2 is not configured in environment variables.');
  }
  if (!s3ClientInstance) {
    s3ClientInstance = new S3Client({
      region: 'auto',
      endpoint: resolveR2Endpoint(),
      forcePathStyle: true,
      // Required for Cloudflare R2 with @aws-sdk/client-s3 >= 3.729: default
      // WHEN_SUPPORTED injects CRC32 headers/trailers that R2 rejects.
      requestChecksumCalculation: 'WHEN_REQUIRED',
      responseChecksumValidation: 'WHEN_REQUIRED',
      maxAttempts: 2,
      credentials: {
        accessKeyId: envTrim('R2_ACCESS_KEY_ID'),
        secretAccessKey: envTrim('R2_SECRET_ACCESS_KEY'),
      },
    });
  }
  return s3ClientInstance;
}

/**
 * Uploads a buffer to Cloudflare R2.
 * @param {object} params
 * @param {string} params.key - R2 object key (e.g. avatars/user-123.jpg)
 * @param {Buffer} params.buffer - File binary content
 * @param {string} params.mimeType - Content type header
 * @returns {Promise<{ key: string, url: string | null }>}
 */
export async function uploadToR2({ key, buffer, mimeType }) {
  const client = getR2Client();
  const bucket = envTrim('R2_BUCKET_NAME');

  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    Body: buffer,
    ContentType: mimeType,
    ContentLength: Buffer.isBuffer(buffer) ? buffer.length : undefined,
  });

  try {
    await client.send(command);
  } catch (err) {
    throw wrapR2Error('upload', key, err);
  }

  const publicBase = envTrim('R2_PUBLIC_URL').replace(/\/+$/, '');
  const url = publicBase ? `${publicBase}/${key}` : null;

  return { key, url };
}

/**
 * Deletes an object from Cloudflare R2.
 * @param {string} key - R2 object key
 */
export async function deleteFromR2(key) {
  if (!key || !isR2Configured()) return;
  const client = getR2Client();
  const bucket = envTrim('R2_BUCKET_NAME');

  const command = new DeleteObjectCommand({
    Bucket: bucket,
    Key: key,
  });

  try {
    await client.send(command);
  } catch (err) {
    if (isR2NotFoundError(err)) return;
    throw wrapR2Error('delete', key, err);
  }
}

/**
 * Retrieves an object stream from Cloudflare R2.
 * @param {string} key - R2 object key
 * @returns {Promise<{ stream: any, contentType: string, contentLength: number, etag: string }>}
 */
export async function getFromR2(key) {
  const client = getR2Client();
  const bucket = envTrim('R2_BUCKET_NAME');

  const command = new GetObjectCommand({
    Bucket: bucket,
    Key: key,
  });

  try {
    const response = await client.send(command);
    return {
      stream: response.Body,
      contentType: response.ContentType,
      contentLength: response.ContentLength,
      etag: response.ETag,
    };
  } catch (err) {
    throw wrapR2Error('get', key, err);
  }
}

/**
 * Reads a full R2 object into a Buffer, converting missing keys into 404.
 * @param {string} key
 * @returns {Promise<Buffer>}
 */
export async function readR2Buffer(key) {
  try {
    const { stream } = await getFromR2(key);
    if (typeof stream?.transformToByteArray === 'function') {
      return Buffer.from(await stream.transformToByteArray());
    }
    const chunks = [];
    for await (const chunk of stream) chunks.push(chunk);
    return Buffer.concat(chunks);
  } catch (err) {
    if (isR2NotFoundError(err)) {
      throw Object.assign(new Error('File not found in storage'), { status: 404 });
    }
    throw err;
  }
}

/**
 * Safely pipes an R2 readable stream to an Express response without risking
 * unhandled stream errors crashing the Node process.
 */
export function pipeR2Stream(stream, res, next) {
  if (!stream || typeof stream.pipe !== 'function') {
    return next(Object.assign(new Error('Storage stream unavailable'), { status: 503 }));
  }
  stream.on('error', (err) => {
    console.error('[r2] stream error:', err?.message || err);
    if (!res.headersSent) {
      next(isR2NotFoundError(err)
        ? Object.assign(new Error('File not found in storage'), { status: 404 })
        : Object.assign(new Error('Media stream interrupted'), { status: 502 }));
    } else {
      res.destroy();
    }
  });
  return stream.pipe(res);
}

/** Resets client instance (primarily for tests) */
export function _resetClientForTesting() {
  s3ClientInstance = null;
}

import crypto from 'node:crypto';
import { config } from '../config.js';

const ALGORITHM = 'aes-256-gcm';
const IV_BYTES = 12;
const TAG_BYTES = 16;
const TEXT_PREFIX = 'enc:v1:';

function deriveKey(secret) {
  return crypto.createHash('sha256').update(`academix-student-records-v1:${secret}`).digest();
}

/**
 * Derives a dedicated 256-bit AES key for student school records using domain separation.
 * In production, RECORDS_ENCRYPTION_KEY is mandatory (never falls back to JWT_SECRET).
 */
export function getRecordEncryptionKey() {
  const secret = process.env.RECORDS_ENCRYPTION_KEY
    || process.env.ENCRYPTION_KEY
    || config.recordsEncryptionKey;
  if (!secret) {
    throw new Error('RECORDS_ENCRYPTION_KEY is required to encrypt or decrypt student records.');
  }
  return deriveKey(secret);
}

function getFallbackDecryptionKeys() {
  const keys = [];
  if (process.env.RECORDS_ENCRYPTION_KEY_PREV) {
    keys.push(deriveKey(process.env.RECORDS_ENCRYPTION_KEY_PREV));
  }
  return keys;
}

/**
 * Encrypts a binary buffer (PDF, PNG, DOCX, etc.) using AES-256-GCM.
 * Packed format: [12-byte IV][16-byte Tag][Ciphertext]
 *
 * @param {Buffer} plainBuffer
 * @returns {{ encryptedPayload: Buffer, sha256: string, encryptedSizeBytes: number }}
 */
export function encryptFileBuffer(plainBuffer) {
  if (!Buffer.isBuffer(plainBuffer)) {
    throw new TypeError('plainBuffer must be a Buffer');
  }
  const key = getRecordEncryptionKey();
  const iv = crypto.randomBytes(IV_BYTES);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

  const ciphertext = Buffer.concat([cipher.update(plainBuffer), cipher.final()]);
  const tag = cipher.getAuthTag();
  const encryptedPayload = Buffer.concat([iv, tag, ciphertext]);
  const sha256 = crypto.createHash('sha256').update(plainBuffer).digest('hex');

  return {
    encryptedPayload,
    sha256,
    encryptedSizeBytes: encryptedPayload.length,
  };
}

/**
 * Decrypts a binary buffer previously encrypted with encryptFileBuffer.
 * Authenticates ciphertext with the GCM tag; throws if tampered with or corrupted.
 *
 * @param {Buffer} encryptedPayload
 * @returns {Buffer} decrypted plaintext buffer
 */
export function decryptFileBuffer(encryptedPayload) {
  if (!Buffer.isBuffer(encryptedPayload)) {
    throw new TypeError('encryptedPayload must be a Buffer');
  }
  if (encryptedPayload.length < IV_BYTES + TAG_BYTES) {
    throw new Error('Encrypted payload is corrupted or truncated');
  }

  const iv = encryptedPayload.subarray(0, IV_BYTES);
  const tag = encryptedPayload.subarray(IV_BYTES, IV_BYTES + TAG_BYTES);
  const ciphertext = encryptedPayload.subarray(IV_BYTES + TAG_BYTES);

  const tryDecrypt = (key) => {
    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(ciphertext), decipher.final()]);
  };

  try {
    return tryDecrypt(getRecordEncryptionKey());
  } catch (primaryErr) {
    for (const prevKey of getFallbackDecryptionKeys()) {
      try { return tryDecrypt(prevKey); } catch { /* try next */ }
    }
    throw primaryErr;
  }
}

/**
 * Encrypts a sensitive string (e.g. referral notes or academic intervention records)
 * into a versioned prefix string: enc:v1:<base64-payload>.
 *
 * @param {string} text
 * @returns {string}
 */
export function encryptText(text) {
  if (text === null || text === undefined || text === '') return text;
  const { encryptedPayload } = encryptFileBuffer(Buffer.from(String(text), 'utf8'));
  return `${TEXT_PREFIX}${encryptedPayload.toString('base64')}`;
}

/**
 * Decrypts an encrypted string created by encryptText.
 * Gracefully returns legacy plaintext if the string does not have the enc:v1: prefix.
 *
 * @param {string} value
 * @returns {string}
 */
export function decryptText(value) {
  if (value === null || value === undefined || typeof value !== 'string') return value;
  if (!value.startsWith(TEXT_PREFIX)) return value; // legacy plaintext backward compatibility

  try {
    const rawBase64 = value.slice(TEXT_PREFIX.length);
    const payload = Buffer.from(rawBase64, 'base64');
    const decrypted = decryptFileBuffer(payload);
    return decrypted.toString('utf8');
  } catch {
    return '[Confidential note encrypted]';
  }
}

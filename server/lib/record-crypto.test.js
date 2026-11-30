import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {
  getRecordEncryptionKey,
  encryptFileBuffer,
  decryptFileBuffer,
  encryptText,
  decryptText,
} from './record-crypto.js';

test('getRecordEncryptionKey returns a 32-byte (256-bit) buffer', () => {
  const key = getRecordEncryptionKey();
  assert.ok(Buffer.isBuffer(key));
  assert.equal(key.length, 32);
});

test('encryptFileBuffer and decryptFileBuffer round-trip binary data cleanly', () => {
  const original = Buffer.from('Official Student Transcript of Records - LCCB Bacolod', 'utf8');
  const { encryptedPayload, sha256, encryptedSizeBytes } = encryptFileBuffer(original);

  assert.ok(Buffer.isBuffer(encryptedPayload));
  assert.equal(encryptedSizeBytes, encryptedPayload.length);
  assert.notDeepEqual(encryptedPayload, original, 'Ciphertext must not match plaintext');

  // Verify SHA-256
  const expectedHash = crypto.createHash('sha256').update(original).digest('hex');
  assert.equal(sha256, expectedHash);

  // Decrypt
  const decrypted = decryptFileBuffer(encryptedPayload);
  assert.deepEqual(decrypted, original);
  assert.equal(decrypted.toString('utf8'), 'Official Student Transcript of Records - LCCB Bacolod');
});

test('decryptFileBuffer rejects tampered ciphertext via GCM auth tag', () => {
  const original = Buffer.from('Certificate of Enrollment & Grades', 'utf8');
  const { encryptedPayload } = encryptFileBuffer(original);

  // Tamper with one byte in the ciphertext body
  const tampered = Buffer.from(encryptedPayload);
  tampered[tampered.length - 1] ^= 0xff;

  assert.throws(
    () => decryptFileBuffer(tampered),
    /Unsupported state or unable to authenticate data|authentication tag/i,
  );
});

test('decryptFileBuffer rejects truncated payloads', () => {
  assert.throws(() => decryptFileBuffer(Buffer.alloc(10)), /corrupted or truncated/i);
  assert.throws(() => decryptFileBuffer('not-a-buffer'), /must be a Buffer/i);
});

test('encryptText and decryptText round-trip sensitive text strings', () => {
  const notes = 'Student struggling in discrete math; needs immediate tutor referral intervention.';
  const encrypted = encryptText(notes);

  assert.ok(encrypted.startsWith('enc:v1:'));
  assert.notEqual(encrypted, notes);

  const decrypted = decryptText(encrypted);
  assert.equal(decrypted, notes);
});

test('decryptText preserves legacy unencrypted text gracefully', () => {
  const legacyNote = 'Legacy referral note entered before encryption.';
  assert.equal(decryptText(legacyNote), legacyNote);
  assert.equal(decryptText(null), null);
  assert.equal(decryptText(''), '');
});

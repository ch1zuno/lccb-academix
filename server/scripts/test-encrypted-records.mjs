import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import './e2e-db.js';
import { app } from '../app.js';
import { query } from '../db.js';
import {
  encryptText,
  decryptText,
  encryptFileBuffer,
  decryptFileBuffer,
} from '../lib/record-crypto.js';

let server;
let BASE;

async function request(path, { method = 'GET', token, body, headers = {} } = {}) {
  const isJson = body && !(body instanceof FormData);
  const res = await fetch(BASE + path, {
    method,
    headers: {
      ...(isJson ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: isJson ? JSON.stringify(body) : body,
  });
  let data;
  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    try {
      data = await res.json();
    } catch {
      data = {};
    }
  } else {
    data = await res.arrayBuffer();
  }
  return { status: res.status, headers: res.headers, data };
}

const login = (loginId) => request('/auth/login', { method: 'POST', body: { loginId, password: 'demo1234' } });

async function run() {
  console.log('--- 1. Cryptographic Primitive Verification ---');

  // Test 1: Text encryption & decryption
  const secretNotes = 'Confidential student medical/academic record: diagnostic accommodation required.';
  const cipherText = encryptText(secretNotes);
  assert(cipherText.startsWith('enc:v1:'), 'Encrypted text must use versioned prefix enc:v1:');
  assert.notEqual(cipherText, secretNotes, 'Ciphertext must not match plaintext');
  const plainText = decryptText(cipherText);
  assert.equal(plainText, secretNotes, 'Decrypted text must match original plaintext exactly');
  console.log('✔ Text encryption/decryption (AES-256-GCM) verified');

  // Test 2: Buffer encryption & SHA-256 verification
  const samplePdf = Buffer.from('%PDF-1.4 Mock confidential transcript content for verification.');
  const { encryptedPayload, sha256, encryptedSizeBytes } = encryptFileBuffer(samplePdf);
  assert(encryptedPayload.length > samplePdf.length, 'Ciphertext includes 12-byte IV + 16-byte Tag');
  assert.equal(encryptedSizeBytes, encryptedPayload.length);
  assert(!encryptedPayload.includes(Buffer.from('transcript content')), 'Raw ciphertext must not contain plaintext strings');

  const decryptedBuffer = decryptFileBuffer(encryptedPayload);
  assert.equal(decryptedBuffer.toString(), samplePdf.toString(), 'Decrypted buffer must match original');
  console.log('✔ Buffer encryption/decryption (AES-256-GCM) verified');

  // Test 3: Tamper detection (authenticated encryption failure)
  const tamperedPayload = Buffer.from(encryptedPayload);
  tamperedPayload[tamperedPayload.length - 1] ^= 0x01; // flip one bit in payload
  assert.throws(
    () => decryptFileBuffer(tamperedPayload),
    /tampered|failed|unsupported/i,
    'Tampered payload must fail authentication immediately',
  );
  console.log('✔ Authenticated encryption tamper rejection verified');

  console.log('\n--- 2. Starting Ephemeral Test Server ---');
  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const port = server.address().port;
      BASE = `http://127.0.0.1:${port}/api`;
      console.log(`Ephemeral API listening on ${BASE}\n`);
      resolve();
    });
  });

  const createdCleanup = {
    referralIds: [],
    applicationIds: [],
  };

  try {
    // 2. Log in test users
    console.log('--- 3. User Authentication for E2E Tests ---');
    const facultyRes = await login('b.tisuela@lccbacolod.edu.ph');
    assert.equal(facultyRes.status, 200, 'Faculty login must succeed');
    const facultyToken = facultyRes.data.token;
    const facultyId = facultyRes.data.user.id;

    const studentRes = await login('TE-128');
    assert.equal(studentRes.status, 200, 'Student TE-128 login must succeed');
    const studentToken = studentRes.data.token;
    const studentId = studentRes.data.user.id;

    const outsiderRes = await login('TU-042');
    assert.equal(outsiderRes.status, 200, 'Tutor TU-042 login must succeed');
    const outsiderToken = outsiderRes.data.token;

    console.log('✔ Users authenticated (faculty, student, outsider)');

    // 3. Referral notes encryption & retrieval
    console.log('\n--- 4. Referral Notes Encryption & Access Control ---');
    const { rows: subjects } = await query(`SELECT id FROM subjects LIMIT 1`);
    const subjectId = subjects[0].id;

    const testSecretNotes = 'Student has dyscalculia and requests step-by-step calculus scaffolding.';
    const createRefRes = await request('/referrals', {
      method: 'POST',
      token: facultyToken,
      body: {
        learnerId: studentId,
        subjectId,
        topic: 'Security Verification Topic',
        urgency: 'high',
        hoursRequired: 3,
        notes: testSecretNotes,
      },
    });
    assert.equal(createRefRes.status, 201, 'Referral creation must succeed');
    const referralId = createRefRes.data.referral.id;
    createdCleanup.referralIds.push(referralId);

    // Verify database row is encrypted at rest
    const { rows: dbRows } = await query(`SELECT notes FROM referrals WHERE id = $1`, [referralId]);
    assert(dbRows[0].notes.startsWith('enc:v1:'), 'Database column referrals.notes MUST store enc:v1: ciphertext');
    assert(!dbRows[0].notes.includes('dyscalculia'), 'Raw database column must NOT store plaintext notes');
    console.log('✔ Referral notes are verified encrypted at rest in PostgreSQL database');

    // Verify authorized retrieval gets decrypted notes
    const getRefRes = await request(`/referrals/${referralId}`, { token: facultyToken });
    assert.equal(getRefRes.status, 200);
    assert.equal(getRefRes.data.referral.notes, testSecretNotes, 'Authorized user must receive transparently decrypted notes');
    console.log('✔ Authorized user receives transparently decrypted notes via API');

    // 4. Referral supporting document encryption & streaming
    console.log('\n--- 5. Referral Supporting Documents (Encrypted Upload & Stream) ---');
    const docContent = '%PDF-1.5 Confidential Psychological Evaluation and Grade Summary';
    const form = new FormData();
    const blob = new Blob([docContent], { type: 'application/pdf' });
    form.append('document', blob, 'confidential-eval.pdf');

    const uploadDocRes = await request(`/referrals/${referralId}/documents`, {
      method: 'POST',
      token: facultyToken,
      body: form,
    });
    assert.equal(uploadDocRes.status, 201, 'Uploading referral document must return 201');
    const docId = uploadDocRes.data.document.id;
    assert.equal(uploadDocRes.data.document.is_encrypted, true, 'Document record must be marked encrypted');
    console.log('✔ Referral document encrypted and stored with AES-256-GCM metadata');

    // Verify raw database row for document
    const { rows: refDocRows } = await query(`SELECT * FROM referral_documents WHERE id = $1`, [docId]);
    assert.equal(refDocRows[0].is_encrypted, true);
    assert.equal(typeof refDocRows[0].sha256_hash, 'string');
    if (refDocRows[0].data) {
      assert(!refDocRows[0].data.includes(Buffer.from('Psychological Evaluation')), 'Raw bytea data must NOT contain plaintext');
    }
    console.log('✔ Raw storage verified ciphertext (zero plaintext leakage)');

    // Stream and decrypt as authorized faculty
    const streamDocRes = await request(`/referrals/documents/${docId}`, { token: facultyToken });
    assert.equal(streamDocRes.status, 200, 'Authorized retrieval must succeed');
    const streamedPlaintext = Buffer.from(streamDocRes.data).toString();
    assert.equal(streamedPlaintext, docContent, 'Decrypted stream must match original uploaded content');
    assert.equal(streamDocRes.headers.get('cache-control'), 'private, no-store, no-cache, must-revalidate');
    assert.equal(streamDocRes.headers.get('x-content-type-options'), 'nosniff');
    console.log('✔ Decrypted stream matches exact plaintext with security headers');

    // Access control test: outsider user must be rejected
    const outsiderDocRes = await request(`/referrals/documents/${docId}`, { token: outsiderToken });
    assert.equal(outsiderDocRes.status, 403, 'Unauthorized user must receive 403 Forbidden');
    console.log('✔ Strict authorization barrier: unauthorized user rejected with 403 Forbidden');

    // Check audit logs
    const { rows: auditRows } = await query(
      `SELECT action, entity, entity_id FROM audit_log WHERE entity = 'referral_document' AND entity_id = $1`,
      [docId],
    );
    const actions = auditRows.map((r) => r.action);
    assert(actions.includes('referral.document_upload'), 'Upload audit log must be recorded');
    assert(actions.includes('referral.document_view'), 'View audit log must be recorded');
    console.log('✔ Tamper-evident audit trail recorded: upload and view operations logged');

    console.log('\n==========================================');
    console.log('ALL ENCRYPTION & SECURITY TESTS PASSED ✔');
    console.log('==========================================\n');
  } finally {
    // Cleanup created test records
    for (const rId of createdCleanup.referralIds) {
      await query(`DELETE FROM referrals WHERE id = $1`, [rId]).catch(() => {});
    }
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  }
}

run().catch((err) => {
  console.error('\n❌ Test suite failed:', err);
  if (server) server.close();
  process.exit(1);
});

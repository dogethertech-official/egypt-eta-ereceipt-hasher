import test from 'node:test'
import assert from 'node:assert/strict'
import {
  serializeEtaDocument,
  computeEtaReceiptUuid,
  validateEtaReceiptHeader,
} from '../src/index.mjs'

const sampleReceipt = {
  header: {
    dateTimeIssued: '2026-12-05T14:30:00Z',
    receiptNumber: 'CAI-01-00042',
    uuid: '',
    previousUUID: '',
    currency: 'EGP',
  },
  documentType: {
    receiptType: 'S',
    typeVersion: '1.2',
  },
  seller: {
    rin: '123456789',
    companyTradeName: 'دوجيذر للتجزئة',
    branchCode: '0',
    deviceSerialNumber: 'POS-CAI-01',
    activityCode: '4711',
  },
  itemData: [
    {
      internalCode: 'SKU-100',
      description: 'قهوة عربية 250 جم',
      itemType: 'GS1',
      quantity: 2,
      unitPrice: 120.5,
      netSale: 241,
      total: 274.74,
    },
  ],
  totalAmount: 274.74,
}

test('serializes keys uppercase with quoted primitives and repeated array keys', () => {
  const canonical = serializeEtaDocument(sampleReceipt)
  assert.ok(canonical.includes('"HEADER"'))
  assert.ok(canonical.includes('"DATETIMEISSUED""2026-12-05T14:30:00Z"'))
  assert.ok(canonical.includes('"ITEMDATA""ITEMDATA""INTERNALCODE""SKU-100"'))
  assert.ok(!canonical.includes('"UUID"'), 'header.uuid must be omitted from canonical payload')
})

test('computes deterministic 64-char SHA-256 hex UUID regardless of existing header.uuid', () => {
  const uuidA = computeEtaReceiptUuid(sampleReceipt)
  const uuidB = computeEtaReceiptUuid({
    ...sampleReceipt,
    header: { ...sampleReceipt.header, uuid: 'existing-placeholder-uuid' },
  })
  assert.match(uuidA, /^[a-f0-9]{64}$/)
  assert.equal(uuidA, uuidB)
})

test('changes UUID when any line item amount changes', () => {
  const uuidOriginal = computeEtaReceiptUuid(sampleReceipt)
  const uuidModified = computeEtaReceiptUuid({
    ...sampleReceipt,
    totalAmount: 275.0,
  })
  assert.notEqual(uuidOriginal, uuidModified)
})

test('validates compliant Egypt ETA e-Receipt headers and rejects malformed RIN / timestamp', () => {
  const ok = validateEtaReceiptHeader(sampleReceipt)
  assert.equal(ok.valid, true)
  assert.equal(ok.errors.length, 0)

  const bad = validateEtaReceiptHeader({
    header: { dateTimeIssued: '2026-12-05 14:30:00', receiptNumber: '', currency: 'EG' },
    documentType: { receiptType: 'X', typeVersion: '1.2' },
    seller: { rin: '12345', branchCode: '', deviceSerialNumber: '' },
  })
  assert.equal(bad.valid, false)
  assert.ok(bad.errors.length >= 6)
})

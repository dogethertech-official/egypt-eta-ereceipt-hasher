/**
 * @dogethertech/egypt-eta-ereceipt-hasher
 * Zero-dependency Egypt Tax Authority (ETA) e-Receipt canonical serialization & SHA-256 UUID helper.
 * MIT License — DoGether Tech (https://dogethertech.com)
 */

import { createHash } from 'node:crypto'

const OMITTED_KEYS = new Set(['uuid', 'signatures'])

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function serializePrimitive(value) {
  if (typeof value === 'string') return `"${value}"`
  if (typeof value === 'number' || typeof value === 'boolean') return `"${String(value)}"`
  return '""'
}

function serializeNode(node, omitHeaderUuid) {
  if (!isPlainObject(node)) {
    return serializePrimitive(node)
  }

  let output = ''
  for (const [key, value] of Object.entries(node)) {
    if (value === undefined || value === null) continue
    const lowerKey = key.toLowerCase()
    if (omitHeaderUuid && OMITTED_KEYS.has(lowerKey)) continue

    const upperKey = `"${key.toUpperCase()}"`

    if (Array.isArray(value)) {
      output += upperKey
      for (const item of value) {
        output += upperKey
        if (isPlainObject(item)) {
          output += serializeNode(item, false)
        } else {
          output += serializePrimitive(item)
        }
      }
    } else if (isPlainObject(value)) {
      output += upperKey
      output += serializeNode(value, lowerKey === 'header')
    } else {
      output += upperKey
      output += serializePrimitive(value)
    }
  }
  return output
}

/**
 * Serializes an Egypt ETA e-Receipt JSON object into its canonical UTF-8 string
 * (stripping header.uuid and root signatures before hashing, per ETA UUID algorithm).
 */
export function serializeEtaDocument(receipt) {
  if (!isPlainObject(receipt)) {
    throw new TypeError('ETA receipt document must be a plain JSON object')
  }
  return serializeNode(receipt, true)
}

/**
 * Computes the deterministic 64-character lowercase SHA-256 hex UUID for an Egypt ETA e-Receipt.
 */
export function computeEtaReceiptUuid(receipt) {
  const canonical = serializeEtaDocument(receipt)
  return createHash('sha256').update(canonical, 'utf8').digest('hex')
}

/**
 * Validates core Egypt ETA e-Receipt header & seller fields before queueing for offline sync.
 */
export function validateEtaReceiptHeader(receipt) {
  const errors = []
  if (!isPlainObject(receipt)) {
    return { valid: false, errors: ['Receipt payload must be a JSON object'] }
  }

  const header = receipt.header
  const seller = receipt.seller

  if (!isPlainObject(header)) {
    errors.push('Missing required receipt.header object')
  } else {
    if (!header.dateTimeIssued || Number.isNaN(Date.parse(header.dateTimeIssued)) || !String(header.dateTimeIssued).endsWith('Z')) {
      errors.push('header.dateTimeIssued must be a valid ISO-8601 UTC timestamp ending in Z')
    }
    if (!header.receiptNumber || typeof header.receiptNumber !== 'string') {
      errors.push('header.receiptNumber must be a non-empty string')
    }
    if (!header.currency || !/^[A-Z]{3}$/.test(header.currency)) {
      errors.push('header.currency must be a 3-letter ISO-4217 code (e.g., EGP)')
    }
  }

  if (!isPlainObject(seller)) {
    errors.push('Missing required receipt.seller object')
  } else {
    if (!seller.rin || !/^\d{9}$/.test(String(seller.rin))) {
      errors.push('seller.rin must be a 9-digit Egyptian Tax Registration Number (RIN)')
    }
    if (!seller.branchCode || typeof seller.branchCode !== 'string') {
      errors.push('seller.branchCode is required')
    }
    if (!seller.deviceSerialNumber || typeof seller.deviceSerialNumber !== 'string') {
      errors.push('seller.deviceSerialNumber (POS terminal serial) is required')
    }
  }

  const docType = receipt.documentType
  if (!isPlainObject(docType) || !['S', 'R', 'SR', 's', 'r', 'sr'].includes(String(docType.receiptType || ''))) {
    errors.push("documentType.receiptType must be 'S' (Sale), 'R' (Return), or 'SR' (Return without reference)")
  }

  return { valid: errors.length === 0, errors }
}

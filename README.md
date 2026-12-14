# `@dogethertech/egypt-eta-ereceipt-hasher`

Zero-dependency, MIT-licensed **Egypt Tax Authority (ETA) e-Receipt (Law 206/2020)** canonical document serializer, deterministic SHA-256 UUID generator, and header validator for Offline-First POS and custom ERP systems (`Node.js >= 18`).

Built and maintained by **[DoGether Tech (دوجيذر تك)](https://dogethertech.com)** for Egyptian multi-branch retail, F&B, and wholesale POS deployments.

## Features

- **Canonical ETA Document Serialization (`serializeEtaDocument`)**: Uppercase property keys, double-quoted primitive values, repeated array parent keys, and automatic stripping of `header.uuid` and `signatures`.
- **Deterministic Offline UUID Generation (`computeEtaReceiptUuid`)**: Computes the exact 64-character lowercase SHA-256 hex digest using Node's built-in `node:crypto` — safe for Offline-First SQLite WAL cashier queues before background ETA upload.
- **Pre-Queue Header Validation (`validateEtaReceiptHeader`)**: Verifies 9-digit Egyptian RIN (`^\d{9}$`), UTC ISO-8601 `dateTimeIssued`, 3-letter ISO-4217 `currency`, `branchCode`, `deviceSerialNumber`, and `documentType.receiptType` (`S` / `R` / `SR`).
- **Zero runtime dependencies** with TypeScript declarations included (`src/index.d.ts`).

## Installation

```bash
npm install @dogethertech/egypt-eta-ereceipt-hasher
```

## Usage

```js
import {
  computeEtaReceiptUuid,
  validateEtaReceiptHeader,
} from '@dogethertech/egypt-eta-ereceipt-hasher'

const receipt = {
  header: {
    dateTimeIssued: '2026-12-05T14:30:00Z',
    receiptNumber: 'CAI-01-00042',
    previousUUID: '',
    currency: 'EGP',
  },
  documentType: { receiptType: 'S', typeVersion: '1.2' },
  seller: {
    rin: '123456789',
    branchCode: '0',
    deviceSerialNumber: 'POS-CAI-01',
  },
  totalAmount: 274.74,
}

const check = validateEtaReceiptHeader(receipt)
if (check.valid) {
  const uuid = computeEtaReceiptUuid(receipt)
  console.log('ETA Receipt UUID:', uuid)
}
```

## Run Tests

```bash
npm test
```

## Related Engineering Resources (DoGether Tech)

- [Free Egypt ETA e-Invoicing & e-Receipt Readiness Checker](https://dogethertech.com/tools/eta-compliance-checker)
- [Offline-First Retail POS Architecture Study (SQLite WAL + ESC/POS)](https://dogethertech.com/technical-studies/realtime-pos-offline-first-retail)
- [POS Systems & Cashier Engineering in Egypt](https://dogethertech.com/services/pos)
- [Companion Driver: `@dogethertech/web-bluetooth-escpos-arabic`](https://github.com/dogethertech-official/web-bluetooth-escpos-arabic)

## License

MIT © 2026 [DoGether Tech](https://dogethertech.com)

export interface EtaReceiptHeader {
  dateTimeIssued: string
  receiptNumber: string
  uuid?: string
  previousUUID?: string
  currency: string
  [key: string]: unknown
}

export interface EtaSeller {
  rin: string
  companyTradeName?: string
  branchCode: string
  deviceSerialNumber: string
  activityCode?: string
  [key: string]: unknown
}

export interface EtaDocumentType {
  receiptType: 'S' | 'R' | 'SR' | 's' | 'r' | 'sr'
  typeVersion: string
}

export interface EtaReceiptDocument {
  header: EtaReceiptHeader
  documentType: EtaDocumentType
  seller: EtaSeller
  [key: string]: unknown
}

export interface EtaHeaderValidationResult {
  valid: boolean
  errors: string[]
}

export declare function serializeEtaDocument(receipt: Record<string, unknown>): string
export declare function computeEtaReceiptUuid(receipt: Record<string, unknown>): string
export declare function validateEtaReceiptHeader(receipt: unknown): EtaHeaderValidationResult

import assert from 'node:assert/strict'
import { detectSpreadsheetHeader } from './spreadsheet.ts'

const result = detectSpreadsheetHeader([['Vendor report'], [], ['Part Name', 'Material Code', 'Part Name'], ['Bracket', '1001', 'duplicate']], ['sap_code', 'part_name'], {sap_code:['material code'],part_name:['part name']})
assert.equal(result.headerRow, 3)
assert.equal(result.mapping.sap_code, 'Material Code')
assert.equal(result.mapping.part_name, 'Part Name')
assert.equal(result.rows[0]['Part Name (2)'], 'duplicate')
assert.throws(() => detectSpreadsheetHeader([['No known header']], ['sap_code'], {}), /Could not detect/)
console.log('Spreadsheet header detection passed')

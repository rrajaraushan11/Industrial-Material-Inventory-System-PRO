import assert from 'node:assert/strict'
import * as XLSX from 'xlsx'
import { createDispatchWorkbook } from './dispatch-export.ts'

const row = {sapCode:'1001',partName:'Bracket',supplier:'Vendor',buyer:'NW',totalSapStock:70,stockDiff:35,effectiveStock:35,requirements:[20,20,10,0,5],dispatchDays:[0,5,10,0,5],total5DayDispatch:20,packQty:10,boxesRequired:2}
const workbook = createDispatchWorkbook([row])
const bytes = XLSX.write(workbook, {type:'buffer', bookType:'xlsx'})
const roundTrip = XLSX.read(bytes, {type:'buffer',cellFormula:true})
const sheet = roundTrip.Sheets.Supplier_Daily_5Day_Dispatch
assert.equal(sheet.G2.f, 'MAX(0,E2-MAX(0,F2))')
assert.equal(sheet.M2.f, 'MAX(0,H2-G2)')
assert.equal(sheet.N2.f, 'MAX(0,I2-MAX(0,G2-SUM(H2:H2)))')
assert.equal(sheet.Q2.f, 'MAX(0,L2-MAX(0,G2-SUM(H2:K2)))')
assert.equal(sheet.R2.f, 'SUM(M2:Q2)')
assert.equal(sheet.T2.f, 'IF(S2>0,ROUNDUP(R2/S2,0),R2)')
assert.equal(sheet.U2.f, 'SUM(H2:L2)')
assert.equal(sheet.U2.v, 55)
assert.equal(sheet.R2.v, 20)
console.log('Dispatch workbook formulas passed')

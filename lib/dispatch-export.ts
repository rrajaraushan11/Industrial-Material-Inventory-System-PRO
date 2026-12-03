import * as XLSX from 'xlsx'

export type DispatchExportRow = {
  sapCode: string
  partName: string
  supplier: string
  buyer: string
  totalSapStock: number
  stockDiff: number
  effectiveStock: number
  requirements: number[]
  dispatchDays: number[]
  total5DayDispatch: number
  packQty: number
  boxesRequired: number
}

export function createDispatchWorkbook(rows: DispatchExportRow[]) {
  const headers = ['SAP Code', 'Part Name', 'Supplier', 'Buyer', 'Total SAP Stock', 'Diff (Sys - Phy)', 'Effective Stock', 'D1 Requirement', 'D2 Requirement', 'D3 Requirement', 'D4 Requirement', 'D5 Requirement', 'Day 1 Dispatch', 'Day 2 Dispatch', 'Day 3 Dispatch', 'Day 4 Dispatch', 'Day 5 Dispatch', 'Total 5-Day Dispatch', 'Pack Qty', 'Boxes Required', 'Total 5-Day Req']
  const sheet = XLSX.utils.aoa_to_sheet([headers, ...rows.map(row => [row.sapCode, row.partName, row.supplier, row.buyer, row.totalSapStock, row.stockDiff, null, ...row.requirements, null, null, null, null, null, null, row.packQty, null, null])])
  rows.forEach((row, index) => {
    const r = index + 2
    const formula = (cell: string, f: string, v: number) => { sheet[`${cell}${r}`] = { t: 'n', f, v } }
    formula('G', `MAX(0,E${r}-MAX(0,F${r}))`, row.effectiveStock)
    for (let day = 0; day < 5; day++) {
      const col = String.fromCharCode(77 + day)
      const requirement = String.fromCharCode(72 + day)
      const remaining = day === 0 ? `G${r}` : `MAX(0,G${r}-SUM(H${r}:${String.fromCharCode(71 + day)}${r}))`
      formula(col, `MAX(0,${requirement}${r}-${remaining})`, row.dispatchDays[day])
    }
    formula('R', `SUM(M${r}:Q${r})`, row.total5DayDispatch)
    formula('T', `IF(S${r}>0,ROUNDUP(R${r}/S${r},0),R${r})`, row.boxesRequired)
    formula('U', `SUM(H${r}:L${r})`, row.requirements.reduce((sum, qty) => sum + qty, 0))
  })
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, sheet, 'Supplier_Daily_5Day_Dispatch')
  return workbook
}

'use client'

import { useState } from 'react'
import * as XLSX from 'xlsx'
import { Download } from 'lucide-react'
import { buyerCode, materialMrp, type WorkspaceData } from '@/lib/mrp-data'
import type { Material } from '@/lib/inventory'

export function DispatchPlan({ data, materials, month }: { data: WorkspaceData; materials: Material[]; month: string }) {
  const [supplier, setSupplier] = useState('All')
  const vendors = [...new Set(materials.map(m => m.vendor_name).filter(Boolean))].sort()
  const rows = materials.filter(m => supplier === 'All' || m.vendor_name === supplier).map(m => ({ m, ...materialMrp(data, m, month) })).filter(row => row.total5DayDispatch > 0)
  const fmt = (n: number) => n.toLocaleString('en-IN', { maximumFractionDigits: 2 })
  function download() {
    const sheet = XLSX.utils.aoa_to_sheet([['SAP Code','Part Name','Supplier','Buyer','Total SAP Stock','Diff (Sys - Phy)','Effective Stock','D1 Requirement','D2 Requirement','D3 Requirement','D4 Requirement','D5 Requirement','Day 1 Dispatch','Day 2 Dispatch','Day 3 Dispatch','Day 4 Dispatch','Day 5 Dispatch','Total 5-Day Dispatch','Pack Qty','Boxes Required'], ...rows.map(({m,totalSapStock,stockDiff,requirements}) => [m.sap_code,m.part_name,m.vendor_name,buyerCode(m.buyer),totalSapStock,stockDiff,null,...requirements,null,null,null,null,null,null,m.pack_qty,null])])
    rows.forEach(({effectiveStock,dispatchDays,total5DayDispatch,boxesRequired}, i) => {
      const r = i + 2
      const formula = (cell: string, f: string, v: number) => { sheet[`${cell}${r}`] = { t: 'n', f, v } }
      formula('G', `MAX(0,E${r}-MAX(0,F${r}))`, effectiveStock)
      for (let d = 0; d < 5; d++) {
        const col = String.fromCharCode(77 + d)
        const req = String.fromCharCode(72 + d)
        const prior = d === 0 ? `G${r}` : `MAX(0,G${r}-SUM(H${r}:${String.fromCharCode(71+d)}${r}))`
        formula(col, `MAX(0,${req}${r}-${prior})`, dispatchDays[d])
      }
      formula('R', `SUM(M${r}:Q${r})`, total5DayDispatch)
      formula('T', `IF(S${r}>0,ROUNDUP(R${r}/S${r},0),R${r})`, boxesRequired)
    })
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, sheet, 'Supplier_Daily_5Day_Dispatch')
    XLSX.writeFile(workbook, `IPD-5-Day-Dispatch-${month}.xlsx`)
  }
  return <section className="overflow-hidden rounded-xl border border-border bg-card"><div className="flex flex-wrap items-end justify-between gap-4 border-b border-border p-5"><div><h2 className="font-bold">Supplier dispatch requirements</h2><p className="mt-1 text-sm text-muted">{rows.length} materials requiring dispatch · {month}</p></div><div className="flex flex-wrap gap-3"><label className="flex flex-col gap-1 text-xs font-semibold text-muted">Supplier<select value={supplier} onChange={e => setSupplier(e.target.value)} className="h-10 rounded-lg border border-border bg-card px-3 text-foreground"><option>All</option>{vendors.map(v => <option key={v}>{v}</option>)}</select></label><button onClick={download} className="inline-flex items-center gap-2 self-end rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white"><Download size={16}/> Download 5-Day Dispatch Excel</button></div></div><div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-background text-xs uppercase text-muted"><tr>{['SAP / Part','Supplier','Buyer','SAP stock','Diff','Effective','Day 1','Day 2','Day 3','Day 4','Day 5','Total','Pack','Boxes'].map(x=><th key={x} className="whitespace-nowrap px-4 py-3">{x}</th>)}</tr></thead><tbody className="divide-y divide-border">{rows.map(({m,totalSapStock,stockDiff,effectiveStock,dispatchDays,total5DayDispatch,boxesRequired})=><tr key={m.id}><td className="px-4 py-3"><strong className="text-primary">{m.sap_code}</strong><div className="min-w-40 text-xs text-muted">{m.part_name}</div></td><td className="whitespace-nowrap px-4 py-3">{m.vendor_name}</td><td className="px-4 py-3">{buyerCode(m.buyer)}</td>{[totalSapStock,stockDiff,effectiveStock,...dispatchDays,total5DayDispatch,Number(m.pack_qty),boxesRequired].map((v,i)=><td key={i} className="whitespace-nowrap px-4 py-3">{fmt(v)}</td>)}</tr>)}</tbody></table>{!rows.length&&<p className="p-8 text-center text-sm text-muted">No dispatch requirements for this selection.</p>}</div></section>
}

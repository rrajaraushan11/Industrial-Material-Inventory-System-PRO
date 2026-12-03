'use client'

import { Mail, MessageCircle } from 'lucide-react'
import { buyerCode, materialMrp, type WorkspaceData } from '@/lib/mrp-data'
import type { Material } from '@/lib/inventory'

export function VendorMatrix({ data, materials, month }: { data: WorkspaceData; materials: Material[]; month: string }) {
  const grouped = new Map<string, ReturnType<typeof materialMrp> & { material: Material } extends infer T ? T[] : never>()
  for (const material of materials) {
    const result = materialMrp(data, material, month)
    if (result.netShortQty <= 0 && result.total5DayDispatch <= 0) continue
    const name = material.vendor_name || 'Unassigned supplier'
    const group = grouped.get(name) || []
    group.push({ ...result, material })
    grouped.set(name, group)
  }
  const groups = [...grouped.entries()].sort(([a], [b]) => a.localeCompare(b))
  return <div className="flex flex-col gap-4">{groups.length === 0 && <section className="rounded-xl border border-border bg-card p-8 text-center text-muted">No supplier follow-ups are needed for this selection.</section>}{groups.map(([name, rows]) => {
    const message = `IPD Chakan material follow-up for ${month}:\n${rows.map(({ material, netShortQty, total5DayDispatch }) => `${material.sap_code} — ${material.part_name}: net short ${netShortQty}, 5-day dispatch ${total5DayDispatch} ${material.uom}`).join('\n')}\nPlease confirm dispatch quantities and delivery dates.`
    const phone = rows.find(row => row.material.vendor_contact)?.material.vendor_contact.replace(/\D/g, '')
    const email = rows.find(row => row.material.vendor_email)?.material.vendor_email
    return <section key={name} className="overflow-hidden rounded-xl border border-border bg-card"><div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-5"><div><h2 className="font-bold">{name}</h2><p className="mt-1 text-sm text-muted">{rows.length} material{rows.length === 1 ? '' : 's'} requiring follow-up</p></div><div className="flex flex-wrap gap-2">{phone && <a href={`https://wa.me/${phone}?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-semibold text-foreground"><MessageCircle size={16}/> WhatsApp</a>}{email && <a href={`mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(`IPD Chakan material follow-up — ${month}`)}&body=${encodeURIComponent(message)}`} className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-semibold text-foreground"><Mail size={16}/> Email</a>}</div></div><div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-background text-xs uppercase text-muted"><tr>{['SAP / Part','Buyer','Effective stock','Net short','5-day dispatch'].map(label => <th key={label} className="whitespace-nowrap px-4 py-3">{label}</th>)}</tr></thead><tbody className="divide-y divide-border">{rows.map(({material,effectiveStock,netShortQty,total5DayDispatch}) => <tr key={material.id}><td className="px-4 py-3"><strong className="text-primary">{material.sap_code}</strong><div className="min-w-40 text-xs text-muted">{material.part_name}</div></td><td className="px-4 py-3">{buyerCode(material.buyer)}</td><td className="px-4 py-3">{effectiveStock.toLocaleString('en-IN')}</td><td className="px-4 py-3">{netShortQty.toLocaleString('en-IN')}</td><td className="px-4 py-3">{total5DayDispatch.toLocaleString('en-IN',{maximumFractionDigits:2})}</td></tr>)}</tbody></table></div></section>
  })}</div>
}

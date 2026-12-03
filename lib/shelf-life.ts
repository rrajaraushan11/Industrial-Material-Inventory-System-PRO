export type ShelfBatch = {
  id: string
  sap_code: string
  part_name: string
  buyer: string
  vendor_name: string
  batch_lot_no: string
  mfg_date: string
  shelf_life_days: number
  expiry_date: string
  batch_qty: number
  uom: string
  storage_location: string
  status: 'Active' | 'Consumed' | 'Scrapped'
  remarks: string
}

const dayMs = 86_400_000
export function expiryDate(mfgDate: string, days: number) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(mfgDate) || !Number.isFinite(days) || days < 0) return ''
  const time = Date.parse(`${mfgDate}T00:00:00Z`)
  if (!Number.isFinite(time)) return ''
  return new Date(time + Math.floor(days) * dayMs).toISOString().slice(0, 10)
}
export function shelfStatus(batch: Pick<ShelfBatch, 'status' | 'expiry_date'>, today: string) {
  if (batch.status !== 'Active') return batch.status
  const expiry = Date.parse(`${batch.expiry_date}T00:00:00Z`)
  const current = Date.parse(`${today}T00:00:00Z`)
  if (!Number.isFinite(expiry) || !Number.isFinite(current)) return 'Unknown'
  const days = Math.round((expiry - current) / dayMs)
  return days < 0 ? 'Expired' : days <= 30 ? 'Use first' : 'Healthy'
}

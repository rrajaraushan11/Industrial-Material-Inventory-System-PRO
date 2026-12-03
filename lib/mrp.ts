export type MrpMaterial = {
  system_stock: number
  fg_stock?: number | null
  physical_stock?: number | null
  min_level: number
  norm_days?: number | null
  lead_time_days?: number | null
  pack_qty?: number | null
}

export type MonthlySchedule = {
  id: string
  schedule_month: string
  sap_code: string
  gross_schedule: number
  net_mrp: number
  working_days: number
  day1_req?: number | null
  day2_req?: number | null
  day3_req?: number | null
  day4_req?: number | null
  day5_req?: number | null
  week1_qty: number
  week2_qty: number
  week3_qty: number
  week4_qty: number
  receipt_till_date: number
  updated_by: string
  updated_at: string
}

export type PurchaseOrder = {
  id: string
  po_number: string
  po_item: string
  sap_code: string
  vendor_code: string
  vendor_name: string
  buyer: string
  target_qty: number
  gr_qty: number
  balance_qty: number
  po_rate: number
  po_validity: string | null
  po_status: string
  updated_at: string
}

export type StockStatus = 'Black' | 'Red' | 'Yellow' | 'Blue' | 'Green'
export type PoAlert = 'PO Amendment Needed' | 'PO Expiring Soon'

const number = (value: unknown) => {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : 0
}

export function calculateMrp(material: MrpMaterial, schedule?: MonthlySchedule | null, purchaseOrders: PurchaseOrder[] = [], today = new Date()) {
  const totalSapStock = number(material.system_stock) + number(material.fg_stock)
  const stockDiff = material.physical_stock == null ? 0 : totalSapStock - number(material.physical_stock)
  const effectiveStock = Math.max(0, totalSapStock - Math.max(0, stockDiff))
  const netMrp = number(schedule?.net_mrp)
  const workingDays = number(schedule?.working_days)
  const dailyAskingRate = netMrp > 0 && workingDays > 0 ? netMrp / workingDays : 0
  const requirements = [schedule?.day1_req, schedule?.day2_req, schedule?.day3_req, schedule?.day4_req, schedule?.day5_req].map(value => value == null ? dailyAskingRate : Math.max(0, number(value)))
  let remaining = effectiveStock
  const dispatchDays = requirements.map(requirement => {
    const dispatch = Math.max(0, requirement - remaining)
    remaining = Math.max(0, remaining - requirement)
    return dispatch
  })
  const total5DayDispatch = dispatchDays.reduce((sum, value) => sum + value, 0)
  const packQty = number(material.pack_qty)
  const boxesRequired = packQty > 0 ? Math.ceil(total5DayDispatch / packQty) : total5DayDispatch
  const leadTimeDays = number(material.lead_time_days)
  const totalNormDays = leadTimeDays + number(material.norm_days)
  const requiredNormQty = Math.ceil(dailyAskingRate * totalNormDays)
  const coverageDays = dailyAskingRate > 0 ? effectiveStock / dailyAskingRate : 999
  const netShortQty = Math.max(0, requiredNormQty - effectiveStock)
  const openOrders = purchaseOrders.filter(po => po.po_status.trim().toLowerCase() === 'open')
  const totalOpenPoBalance = openOrders.reduce((total, po) => total + number(po.balance_qty), 0)
  const alerts: PoAlert[] = []
  if (totalOpenPoBalance < netMrp) alerts.push('PO Amendment Needed')
  const todayUtc = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())
  if (openOrders.some(po => {
    if (!po.po_validity || !/^\d{4}-\d{2}-\d{2}$/.test(po.po_validity)) return false
    const date = Date.parse(`${po.po_validity}T00:00:00Z`)
    return Number.isFinite(date) && date >= todayUtc && date <= todayUtc + 15 * 86400000
  })) alerts.push('PO Expiring Soon')
  let alertStatus: StockStatus = 'Green'
  if (effectiveStock <= 0 && (netMrp > 0 || total5DayDispatch > 0)) alertStatus = 'Black'
  else if (coverageDays < leadTimeDays || effectiveStock < number(material.min_level)) alertStatus = 'Red'
  else if (effectiveStock < requiredNormQty) alertStatus = 'Yellow'
  else if (requiredNormQty > 0 && effectiveStock > requiredNormQty * 1.8) alertStatus = 'Blue'
  return { totalSapStock, stockDiff, effectiveStock, totalAvailableStock: effectiveStock, requirements, dispatchDays, total5DayDispatch, boxesRequired, dailyAskingRate, totalNormDays, requiredNormQty, coverageDays, netShortQty, totalOpenPoBalance, poAlerts: alerts, alertStatus }
}

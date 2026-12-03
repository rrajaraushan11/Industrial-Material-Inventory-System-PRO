import { demoAdmin, seedMaterials, type Issue, type Material, type TeamUser } from './inventory'
import { calculateMrp, type MonthlySchedule, type PurchaseOrder } from './mrp'

export type ActivityLog = { id:string; action_type:string; sap_code:string; details:string; performed_by:string; created_at:string }
export type WorkspaceData = { materials:Material[]; monthly_schedules:MonthlySchedule[]; purchase_orders:PurchaseOrder[]; location_issues:Issue[]; app_users:TeamUser[]; activity_logs:ActivityLog[] }
export type Table = keyof WorkspaceData
export type Write = <K extends Table>(table:K, item:WorkspaceData[K][number], remove?:boolean)=>Promise<boolean>
export const buyerCode = (value:string | undefined) => value?.includes('NW') ? 'NW' : value?.includes('RH') ? 'RH' : value?.includes('OM') ? 'OM' : 'ALL'
export const buyerName = (value:string | undefined) => buyerCode(value)==='NW' ? 'Nilesh Wankhede' : buyerCode(value)==='RH' ? 'Ramesh Hire' : value || 'Unassigned'
const now = '2026-12-01T00:00:00.000Z'
export const seedData:WorkspaceData = {
  materials:seedMaterials,
  monthly_schedules:seedMaterials.map(m=>({id:`schedule-${m.id}`,schedule_month:'2026-12',sap_code:m.sap_code,gross_schedule:m.daily_req*28,net_mrp:m.daily_req*24,working_days:24,day1_req:m.daily_req,day2_req:m.daily_req,day3_req:m.daily_req,day4_req:m.daily_req,day5_req:m.daily_req,week1_qty:m.daily_req*6,week2_qty:m.daily_req*6,week3_qty:m.daily_req*6,week4_qty:m.daily_req*6,receipt_till_date:0,updated_by:'Demo Admin',updated_at:now})),
  purchase_orders:seedMaterials.flatMap((m,i)=>[0,1].map((n)=>({id:`po-${i}-${n}`,po_number:n?`${m.po_number}-2`:m.po_number,po_item:'10',sap_code:m.sap_code,vendor_code:m.vendor_code,vendor_name:m.vendor_name,buyer:m.buyer,target_qty:n?800:m.po_target_qty,gr_qty:n?300:m.po_gr_qty,balance_qty:n?500:m.po_balance_qty,po_rate:m.rate,po_validity:i===2&&!n?'2026-12-12':'2027-03-31',po_status:'Open',updated_at:now}))),
  location_issues:[{id:'issue-1',sap_code:seedMaterials[2].sap_code,part_name:seedMaterials[2].part_name,buyer:seedMaterials[2].buyer,current_location:'',system_stock:seedMaterials[2].system_stock,issue_type:'Wrong Location',physical_qty:200,reporter:'Store team',status:'Pending Review',created_at:now}],
  app_users:[{...demoAdmin,assigned_buyer:'ALL'}], activity_logs:[]
}
export function materialMrp(data:WorkspaceData, material:Material, month:string) {
  const schedule=data.monthly_schedules.find(s=>s.sap_code===material.sap_code&&s.schedule_month===month)
  const orders=data.purchase_orders.filter(p=>p.sap_code===material.sap_code)
  return {...calculateMrp(material,schedule,orders), schedule, orders}
}

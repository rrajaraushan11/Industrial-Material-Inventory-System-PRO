import assert from 'node:assert/strict'
import { calculateMrp } from './mrp.ts'

const material={system_stock:50,fg_stock:20,pending_grn_qty:10,min_level:10,lead_time_days:3,norm_days:2}
const schedule={net_mrp:240,working_days:24}
const order={balance_qty:100,po_status:'Open',po_validity:'2026-12-12'}
const today=new Date(2026,11,3)
const result=calculateMrp(material,schedule,[order],today)
assert.equal(result.totalAvailableStock,80)
assert.equal(result.dailyAskingRate,10)
assert.equal(result.requiredNormQty,50)
assert.equal(result.coverageDays,8)
assert.equal(result.netShortQty,0)
assert.equal(result.totalOpenPoBalance,100)
assert.deepEqual(result.poAlerts,['PO Amendment Needed','PO Expiring Soon'])
assert.equal(result.alertStatus,'Green')
assert.equal(calculateMrp({...material,system_stock:0,fg_stock:0,pending_grn_qty:0},schedule,[],today).alertStatus,'Black')
assert.equal(calculateMrp({...material,system_stock:5,fg_stock:0,pending_grn_qty:0},schedule,[],today).alertStatus,'Red')
assert.equal(calculateMrp({...material,system_stock:40,fg_stock:0,pending_grn_qty:0},schedule,[],today).alertStatus,'Yellow')
assert.equal(calculateMrp({...material,system_stock:100,fg_stock:0,pending_grn_qty:0},schedule,[],today).alertStatus,'Blue')
assert.equal(calculateMrp(material,{net_mrp:0,working_days:0},[],today).coverageDays,999)
assert.equal(calculateMrp(material,schedule,[{...order,po_status:'Closed'}],today).totalOpenPoBalance,0)
assert.deepEqual(calculateMrp(material,schedule,[{...order,po_validity:'2026-12-02'}],today).poAlerts,['PO Amendment Needed'])
console.log('MRP calculations passed')

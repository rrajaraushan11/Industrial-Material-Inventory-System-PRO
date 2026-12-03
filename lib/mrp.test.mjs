import assert from 'node:assert/strict'
import { calculateMrp } from './mrp.ts'

const material={system_stock:50,fg_stock:20,physical_stock:35,min_level:10,lead_time_days:3,norm_days:2,pack_qty:10}
const schedule={net_mrp:240,working_days:24,day1_req:20,day2_req:20,day3_req:10,day4_req:0,day5_req:5}
const order={balance_qty:100,po_status:'Open',po_validity:'2026-12-12'}
const today=new Date(2026,11,3)
const result=calculateMrp(material,schedule,[order],today)
assert.equal(result.totalSapStock,70)
assert.equal(result.stockDiff,35)
assert.equal(result.effectiveStock,35)
assert.deepEqual(result.dispatchDays,[0,5,10,0,5])
assert.equal(result.total5DayDispatch,20)
assert.equal(result.boxesRequired,2)
assert.equal(result.dailyAskingRate,10)
assert.equal(result.requiredNormQty,50)
assert.equal(result.coverageDays,3.5)
assert.equal(result.netShortQty,15)
assert.equal(result.alertStatus,'Yellow')
assert.deepEqual(result.poAlerts,['PO Amendment Needed','PO Expiring Soon'])
assert.equal(calculateMrp({...material,physical_stock:null},schedule,[],today).effectiveStock,70)
assert.equal(calculateMrp({...material,physical_stock:90},schedule,[],today).effectiveStock,70)
assert.equal(calculateMrp({...material,physical_stock:0},schedule,[],today).alertStatus,'Black')
assert.equal(calculateMrp({...material,physical_stock:5},schedule,[],today).alertStatus,'Red')
assert.equal(calculateMrp({...material,system_stock:100,fg_stock:0,physical_stock:100},schedule,[],today).alertStatus,'Blue')
assert.deepEqual(calculateMrp({...material,physical_stock:0}, {net_mrp:240,working_days:24},[],today).dispatchDays,[10,10,10,10,10])
assert.equal(calculateMrp({...material,physical_stock:0,pack_qty:0},schedule,[],today).boxesRequired,55)
console.log('MRP calculations passed')

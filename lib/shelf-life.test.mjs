import assert from 'node:assert/strict'
import { expiryDate, shelfStatus } from './shelf-life.ts'
assert.equal(expiryDate('2026-12-15', 30), '2027-01-14')
assert.equal(shelfStatus({status:'Active',expiry_date:'2026-12-03'}, '2026-12-04'), 'Expired')
assert.equal(shelfStatus({status:'Active',expiry_date:'2027-01-03'}, '2026-12-04'), 'Use first')
assert.equal(shelfStatus({status:'Active',expiry_date:'2027-01-04'}, '2026-12-04'), 'Healthy')
assert.equal(shelfStatus({status:'Consumed',expiry_date:'2026-01-01'}, '2026-12-04'), 'Consumed')
console.log('Shelf-life calculations passed')

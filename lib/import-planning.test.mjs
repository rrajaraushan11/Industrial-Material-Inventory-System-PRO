import assert from 'node:assert/strict'
import { planNewMaterials, planRackUpdates, resolvePoQuantities } from './import-planning.ts'

const plan = planNewMaterials(['A1'], [{sapCode:' a1 '}, {sapCode:'b2'}, {sapCode:'B2'}, {sapCode:'  '}])
assert.deepEqual(plan, {total:4,skippedExisting:2,invalid:1,added:[{sapCode:'B2'}]})
const existing = [{sapCode:'A1',location:'K07, K40'}]
const rows = [{sapCode:'a1',location:'k40, k41'}, {sapCode:'A1',location:'K42; K41'}, {sapCode:'missing',location:'K1'}]
assert.deepEqual(planRackUpdates(existing, rows, 'replace'), {updates:[{sapCode:'A1',location:'K40, K41, K42'}],skipped:1})
assert.deepEqual(planRackUpdates(existing, rows, 'append'), {updates:[{sapCode:'A1',location:'K07, K40, K41, K42'}],skipped:1})
assert.deepEqual(resolvePoQuantities(100, 30, null), {target:100,received:30,balance:70})
assert.deepEqual(resolvePoQuantities(100, null, 25), {target:100,received:75,balance:25})
assert.throws(() => resolvePoQuantities(100, -1), /non-negative/)
console.log('Import planning safeguards passed')

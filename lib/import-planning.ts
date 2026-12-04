export type MaterialCandidate = { sapCode: string }

const codeKey = (value: string) => value.trim().toUpperCase()
const bins = (value: string) => value.split(/[,;\n]+/).map(bin => bin.trim().toUpperCase()).filter(Boolean)
const unique = (values: string[]) => [...new Set(values)]

export function planNewMaterials<T extends MaterialCandidate>(existingCodes: string[], candidates: T[]) {
  const seen = new Set(existingCodes.map(codeKey))
  const added: T[] = []
  let skippedExisting = 0
  let invalid = 0
  for (const candidate of candidates) {
    const code = codeKey(candidate.sapCode)
    if (!code) { invalid++; continue }
    if (seen.has(code)) { skippedExisting++; continue }
    seen.add(code)
    added.push({ ...candidate, sapCode: code })
  }
  return { total: candidates.length, skippedExisting, invalid, added }
}

export function planRackUpdates(existing: { sapCode: string; location: string }[], rows: { sapCode: string; location: string }[], mode: 'replace' | 'append') {
  const current = new Map(existing.map(item => [codeKey(item.sapCode), item]))
  const incoming = new Map<string, string[]>()
  let skipped = 0
  for (const row of rows) {
    const code = codeKey(row.sapCode)
    const locations = bins(row.location)
    if (!current.has(code) || !locations.length) { skipped++; continue }
    incoming.set(code, unique([...(incoming.get(code) || []), ...locations]))
  }
  const updates = [...incoming.entries()].map(([code, locations]) => {
    const material = current.get(code)!
    return { sapCode: material.sapCode, location: unique([...(mode === 'append' ? bins(material.location) : []), ...locations]).join(', ') }
  })
  return { updates, skipped }
}

export function resolvePoQuantities(target: number, received?: number | null, balance?: number | null) {
  for (const value of [target, received, balance]) {
    if (value != null && (!Number.isFinite(value) || value < 0)) throw new Error('PO quantities must be non-negative finite numbers')
  }
  const gr = received ?? (balance == null ? 0 : Math.max(0, target - balance))
  const open = balance ?? Math.max(0, target - gr)
  return { target, received: gr, balance: open }
}

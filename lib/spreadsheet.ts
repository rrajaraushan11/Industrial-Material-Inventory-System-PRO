const normalize = (value: unknown) => String(value ?? '').trim().toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()

export function detectSpreadsheetHeader(matrix: unknown[][], fields: string[], aliases: Record<string, string[]>) {
  const names = new Set(fields.flatMap(field => [field.replaceAll('_', ' '), ...(aliases[field] || [])]).map(normalize))
  let bestRow = -1
  let bestScore = 0
  for (let i = 0; i < Math.min(15, matrix.length); i++) {
    const score = new Set(matrix[i].map(normalize).filter(cell => names.has(cell))).size
    if (score > bestScore) { bestScore = score; bestRow = i }
  }
  if (bestRow < 0) throw new Error('Could not detect a header in the first 15 rows')
  const occurrences = new Map<string, number>()
  const headers = matrix[bestRow].map((value, index) => {
    const name = String(value ?? '').trim() || `Column ${index + 1}`
    const count = (occurrences.get(name) || 0) + 1
    occurrences.set(name, count)
    return count === 1 ? name : `${name} (${count})`
  })
  const rows = matrix.slice(bestRow + 1).filter(row => row.some(value => value !== null && value !== undefined && String(value).trim() !== '')).map(row => Object.fromEntries(headers.map((header, i) => [header, row[i] ?? ''])))
  const mapping: Record<string, string> = {}
  for (const field of fields) {
    const candidates = [field.replaceAll('_', ' '), ...(aliases[field] || [])].map(normalize)
    mapping[field] = headers.find(header => candidates.includes(normalize(header))) || ''
  }
  return { headers, rows, mapping, headerRow: bestRow + 1 }
}

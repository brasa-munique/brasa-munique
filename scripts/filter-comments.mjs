/**
 * Extracts username and comment text from `calls/comments.json`.
 * That file is newline-delimited JSON (one Instagram response per line).
 * Writes `calls/filtered_comments.json`.
 *
 * Run: node scripts/filter-comments.mjs
 */
import { readFileSync, writeFileSync } from "node:fs"

const input = "calls/comments.json"
const output = "calls/filtered_comments.json"

const comments = []
const seen = new Set()

for (const line of readFileSync(input, "utf8").split("\n")) {
  const trimmed = line.trim()
  if (!trimmed) continue

  const payload = JSON.parse(trimmed)
  const edges = payload.data?.xig_polaris_media?.comments_connection?.edges
  if (!edges) continue

  for (const edge of edges) {
    const node = edge.node
    if (!node) continue

    const username = node.user?.username ?? null
    const text = node.text ?? null
    const key = `${username}\0${text}`
    if (seen.has(key)) continue
    seen.add(key)

    comments.push({
      id: comments.length + 1,
      username,
      text,
    })
  }
}

writeFileSync(output, JSON.stringify(comments, null, 2) + "\n")
console.log(`Wrote ${comments.length} comments to ${output}`)

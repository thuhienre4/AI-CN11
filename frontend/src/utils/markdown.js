// A small Markdown reader for AI drafts: headings, paragraphs, lists, tables, bold/italic, code blocks and rules.
// Every piece of text is escaped first, so a draft can never inject HTML into the page or the Word file.

const escapeHtml = (text) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const inline = (text) =>
  escapeHtml(text)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>')

// AI often leaves out the closing "|" of a table row, so any line starting with "|" counts as a row
const isTableRow = (line) => /^\s*\|/.test(line)
const isTableRule = (line) => /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(line)
const cells = (line) => line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((cell) => cell.trim())

export function markdownToHtml(markdown = '') {
  const lines = String(markdown).replace(/\r\n?/g, '\n').split('\n')
  const out = []
  let index = 0
  while (index < lines.length) {
    const line = lines[index]

    if (/^```/.test(line)) {
      const block = []
      index += 1
      while (index < lines.length && !/^```/.test(lines[index])) block.push(lines[index++])
      index += 1
      out.push(`<pre>${escapeHtml(block.join('\n'))}</pre>`)
      continue
    }
    const heading = /^(#{1,4})\s+(.*)$/.exec(line)
    if (heading) {
      const level = heading[1].length
      out.push(`<h${level}>${inline(heading[2])}</h${level}>`)
      index += 1
      continue
    }
    if (/^\s*(-{3,}|\*{3,})\s*$/.test(line)) {
      out.push('<hr>')
      index += 1
      continue
    }
    if (isTableRow(line)) {
      const rows = []
      while (index < lines.length && isTableRow(lines[index])) rows.push(lines[index++])
      const header = rows.length > 1 && isTableRule(rows[1])
      const body = header ? rows.slice(2) : rows.filter((row) => !isTableRule(row))
      const head = header ? `<thead><tr>${cells(rows[0]).map((cell) => `<th>${inline(cell)}</th>`).join('')}</tr></thead>` : ''
      const bodyRows = body.map((row) => `<tr>${cells(row).map((cell) => `<td>${inline(cell)}</td>`).join('')}</tr>`).join('')
      out.push(`<table>${head}<tbody>${bodyRows}</tbody></table>`)
      continue
    }
    const listItem = /^\s*([-*+]|\d+[.)])\s+(.*)$/
    if (listItem.test(line)) {
      const ordered = /^\s*\d/.test(line)
      const items = []
      while (index < lines.length && listItem.test(lines[index]) && /^\s*\d/.test(lines[index]) === ordered) {
        items.push(listItem.exec(lines[index++])[2])
      }
      const tag = ordered ? 'ol' : 'ul'
      out.push(`<${tag}>${items.map((item) => `<li>${inline(item)}</li>`).join('')}</${tag}>`)
      continue
    }
    if (!line.trim()) {
      index += 1
      continue
    }
    // The first line is always taken, so the reader moves forward on any input and can never loop forever
    const paragraph = [inline(lines[index++])]
    while (
      index < lines.length && lines[index].trim() && !/^(#{1,4}\s|```|\s*\|)/.test(lines[index])
      && !listItem.test(lines[index]) && !/^\s*(-{3,}|\*{3,})\s*$/.test(lines[index])
    ) paragraph.push(inline(lines[index++]))
    out.push(`<p>${paragraph.join('<br>')}</p>`)
  }
  return out.join('\n')
}

// Word opens an HTML document saved as .doc; the styles below give the usual school document look.
export function wordDocument(markdown, title = 'Tai lieu') {
  const style = `
    body { font-family: "Times New Roman", serif; font-size: 13pt; line-height: 1.4; }
    h1 { font-size: 15pt; text-align: center; text-transform: uppercase; margin: 12pt 0 6pt; }
    h2 { font-size: 13pt; text-transform: uppercase; margin: 12pt 0 4pt; }
    h3, h4 { font-size: 13pt; margin: 8pt 0 4pt; }
    p { margin: 0 0 6pt; text-align: justify; }
    table { border-collapse: collapse; width: 100%; margin: 6pt 0; }
    th, td { border: 1px solid #000; padding: 3pt 5pt; vertical-align: top; font-size: 12pt; }
    th { background: #f2f2f2; }
    pre { font-family: "Times New Roman", serif; white-space: pre-wrap; margin: 0 0 6pt; }
    .ai-note { font-size: 10pt; font-style: italic; color: #555; }
    @page { size: A4; margin: 2cm 2cm 2cm 3cm; }`
  return `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><title>${escapeHtml(title)}</title><style>${style}</style></head><body>${markdownToHtml(markdown)}</body></html>`
}

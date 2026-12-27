// A4 drawing paper with the textbook frame (20 mm left, 10 mm elsewhere) and a 140 × 32 mm title block.
export const PAPER_STYLES = { blank: 'Giấy trắng', grid: 'Ô vuông 10 mm', isometric: 'Lưới trục đo' }

const line = (x1, y1, x2, y2, width = 0.18, colour = '#a9bccd') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${colour}" stroke-width="${width}"/>`

export function paperSvg(style = 'blank') {
  let guides = ''
  if (style === 'grid') {
    for (let x = 30; x < 200; x += 10) guides += line(x, 10, x, 287)
    for (let y = 20; y < 287; y += 10) guides += line(20, y, 200, y)
  }
  if (style === 'isometric') {
    const step = 10 * Math.cos(Math.PI / 6)
    const rise = 180 * Math.tan(Math.PI / 6)
    for (let x = 20 + step; x < 200; x += step) guides += line(x, 10, x, 287)
    for (let y = 10 - rise; y < 287 + rise; y += 10) guides += line(20, y, 200, y + rise) + line(20, y, 200, y - rise)
  }
  const label = (x, y, text) => `<text x="${x}" y="${y}" font-family="Arial, sans-serif" font-size="3.2">${text}</text>`
  const ink = (x1, y1, x2, y2, width) => line(x1, y1, x2, y2, width, '#000')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="210mm" height="297mm" viewBox="0 0 210 297">
<clipPath id="frame"><rect x="20" y="10" width="180" height="277"/></clipPath><g clip-path="url(#frame)">${guides}</g>
<rect x="60" y="255" width="140" height="32" fill="#fff" stroke="#000" stroke-width="0.5"/>
<rect x="20" y="10" width="180" height="277" fill="none" stroke="#000" stroke-width="0.7"/>
${ink(60, 263, 125, 263, 0.25)}${ink(60, 271, 200, 271, 0.5)}${ink(80, 255, 80, 271, 0.25)}${ink(110, 255, 110, 271, 0.25)}${ink(125, 255, 125, 287, 0.5)}${ink(125, 279, 200, 279, 0.25)}${ink(162, 271, 162, 287, 0.25)}
${label(62, 260.2, 'Người vẽ')}${label(62, 268.2, 'Kiểm tra')}${label(127, 260.2, 'Tên bản vẽ:')}${label(62, 276.5, 'Trường, lớp:')}${label(127, 276.2, 'Vật liệu:')}${label(164, 276.2, 'Tỉ lệ:')}${label(127, 284.2, 'Bài số:')}${label(164, 284.2, 'Ngày:')}
</svg>`
}

/** Prints a document from a hidden frame, so the page around it stays out of the print. */
function printFrame(title, style, body) {
  document.getElementById('drawing-paper')?.remove()
  const frame = document.createElement('iframe')
  frame.id = 'drawing-paper'
  frame.title = title
  frame.style.cssText = 'position:fixed;width:0;height:0;border:0'
  frame.onload = () => { frame.contentWindow.focus(); frame.contentWindow.print() }
  frame.srcdoc = `<!doctype html><meta charset="utf-8"><title>${title}</title><style>${style}</style>${body}`
  document.body.append(frame)
}

export const printPaper = (style) => printFrame('Giấy vẽ A4', '@page{size:A4 portrait;margin:0}body{margin:0}svg{display:block}', paperSvg(style))

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (sign) => `&#${sign.charCodeAt(0)};`)

/** The result slip a student hands in: `facts` are [label, value] pairs, `rows` follow `head`. */
export function labSlipHtml({ title, subtitle, facts, head, rows }) {
  const cells = (tag, list) => list.map((item) => `<${tag}>${escapeHtml(item)}</${tag}>`).join('')
  return `<h1>${escapeHtml(title)}</h1><p>${escapeHtml(subtitle)}</p>
<dl>${facts.map(([name, value]) => `<div><dt>${escapeHtml(name)}</dt><dd>${escapeHtml(value) || '........................'}</dd></div>`).join('')}</dl>
<table><thead><tr>${cells('th', head)}</tr></thead><tbody>${rows.map((row) => `<tr>${cells('td', row)}</tr>`).join('')}</tbody></table>
<p>Nhận xét của giáo viên:</p><div class="note"></div>`
}

export const printLabSlip = (slip) => printFrame(escapeHtml(slip.title),
  '@page{size:A4 portrait;margin:20mm}body{font:12pt Arial,sans-serif;margin:0}h1{font-size:18pt;margin:0}dl{margin:8mm 0}dl div{display:flex;padding:1.5mm 0}dt{width:35mm}dd{margin:0;font-weight:bold}table{width:100%;border-collapse:collapse;margin-bottom:8mm}th,td{border:.3mm solid #000;padding:2mm 3mm;text-align:left}.note{height:35mm;border:.3mm solid #000}',
  labSlipHtml(slip))

/** A multiple-choice test for paper; the answer key is on a page of its own. */
export const testPaperHtml = ({ title, scope, items }) => `<h1>${escapeHtml(title)}</h1><p>${escapeHtml(scope)}</p>
<p>Họ và tên: ........................................................ Lớp: ................</p>
${items.map((item, index) => `<section><p><b>Câu ${index + 1}.</b> ${escapeHtml(item.text)}</p>${item.options.map((option, place) => `<p class="option">${'ABCD'[place]}. ${escapeHtml(option)}</p>`).join('')}</section>`).join('')}
<div class="key"><h1>Đáp án</h1><table><thead><tr><th>Câu</th><th>Đáp án</th></tr></thead><tbody>${items.map((item, index) => `<tr><td>${index + 1}</td><td>${'ABCD'[item.options.indexOf(item.correct)]}</td></tr>`).join('')}</tbody></table></div>`

export const printTestPaper = (paper) => printFrame(escapeHtml(paper.title),
  '@page{size:A4 portrait;margin:18mm}body{font:12pt "Times New Roman",serif;margin:0}h1{font-size:15pt;margin:0;text-align:center}section{break-inside:avoid;margin-top:4mm}p{margin:1.5mm 0}.option{margin-left:6mm}.key{break-before:page}table{border-collapse:collapse;margin:5mm auto}th,td{border:.3mm solid #000;padding:1mm 6mm;text-align:center}',
  testPaperHtml(paper))

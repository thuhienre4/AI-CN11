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

/** Prints one sheet from a hidden frame, so the page around it stays out of the print. */
export function printPaper(style) {
  document.getElementById('drawing-paper')?.remove()
  const frame = document.createElement('iframe')
  frame.id = 'drawing-paper'
  frame.title = 'Giấy vẽ A4'
  frame.style.cssText = 'position:fixed;width:0;height:0;border:0'
  frame.onload = () => { frame.contentWindow.focus(); frame.contentWindow.print() }
  frame.srcdoc = `<!doctype html><title>Giấy vẽ A4</title><style>@page{size:A4 portrait;margin:0}body{margin:0}svg{display:block}</style>${paperSvg(style)}`
  document.body.append(frame)
}

import { describe, expect, it } from 'vitest'
import { markdownToHtml, wordDocument } from './markdown'

describe('markdownToHtml', () => {
  // A table row without its closing "|" used to make the reader loop forever and freeze the page
  it('reads table rows without a closing bar and never hangs on odd lines', () => {
    const html = markdownToHtml('## MA TRẬN\n| Mức độ | Biết | Hiểu\n|---|---|---\n| TN | 4 | 3')
    expect(html).toContain('<th>Mức độ</th>')
    expect(html).toContain('<td>TN</td><td>4</td><td>3</td>')
    for (const odd of ['|', '  |x', 'đoạn\n| bảng', '##### năm dấu', '#', '1.', '```\nkhông đóng', '***']) {
      expect(typeof markdownToHtml(odd)).toBe('string')
    }
  })

  it('reads headings, lists, tables and emphasis', () => {
    const html = markdownToHtml([
      '# ĐỀ KIỂM TRA',
      '## PHẦN I',
      '**Câu 1.** Kì nào *sinh công*?',
      'A. Nạp',
      '- một',
      '- hai',
      '1. bước đầu',
      '2. bước sau',
      '| Câu | Đáp án |',
      '|---|---|',
      '| 1 | C |',
      '---',
    ].join('\n'))
    expect(html).toContain('<h1>ĐỀ KIỂM TRA</h1>')
    expect(html).toContain('<h2>PHẦN I</h2>')
    expect(html).toContain('<p><strong>Câu 1.</strong> Kì nào <em>sinh công</em>?<br>A. Nạp</p>')
    expect(html).toContain('<ul><li>một</li><li>hai</li></ul>')
    expect(html).toContain('<ol><li>bước đầu</li><li>bước sau</li></ol>')
    expect(html).toContain('<table><thead><tr><th>Câu</th><th>Đáp án</th></tr></thead><tbody><tr><td>1</td><td>C</td></tr></tbody></table>')
    expect(html).toContain('<hr>')
  })

  it('never lets a draft inject HTML', () => {
    const html = markdownToHtml('<script>alert(1)</script>\n| <img src=x onerror=alert(1)> |\n```\n<b>x</b>\n```')
    expect(html).not.toContain('<script>')
    expect(html).not.toContain('<img')
    expect(html).not.toContain('<b>')
    expect(html).toContain('&lt;script&gt;')
  })

  it('wraps a Word document with school formatting', () => {
    const doc = wordDocument('# Tên', 'Đề <1>')
    expect(doc).toContain('Times New Roman')
    expect(doc).toContain('<title>Đề &lt;1&gt;</title>')
    expect(doc).toContain('<h1>Tên</h1>')
  })
})

// Material lab (Công nghệ 11, Bài 3 to 5): find out what a sample is from simple tests, then choose materials for parts.
export const TESTS = [
  { id: 'weight', name: 'Cân khối lượng riêng' },
  { id: 'magnet', name: 'Đưa nam châm lại gần' },
  { id: 'bend', name: 'Bẻ, đập nhẹ' },
  { id: 'current', name: 'Thử dẫn điện' },
  { id: 'heat', name: 'Hơ nóng' },
]
export const MATERIALS = [
  { id: 'steel', name: 'Thép', results: { weight: '7,8 g/cm³', magnet: 'Hút mạnh', bend: 'Cong rồi mới gãy', current: 'Đèn sáng', heat: 'Nóng đều, không cháy' } },
  { id: 'iron', name: 'Gang', results: { weight: '7,2 g/cm³', magnet: 'Hút mạnh', bend: 'Gãy giòn, mặt gãy xám', current: 'Đèn sáng', heat: 'Nóng đều, không cháy' } },
  { id: 'aluminium', name: 'Nhôm', results: { weight: '2,7 g/cm³', magnet: 'Không hút', bend: 'Cong dễ dàng', current: 'Đèn sáng rõ', heat: 'Nóng rất nhanh' } },
  { id: 'copper', name: 'Đồng', results: { weight: '8,9 g/cm³', magnet: 'Không hút', bend: 'Cong dễ dàng', current: 'Đèn sáng rất rõ', heat: 'Nóng rất nhanh' } },
  { id: 'plastic', name: 'Nhựa nhiệt dẻo', results: { weight: '0,95 g/cm³', magnet: 'Không hút', bend: 'Uốn cong, bật lại', current: 'Đèn không sáng', heat: 'Mềm ra' } },
  { id: 'ceramic', name: 'Gốm', results: { weight: '3,9 g/cm³', magnet: 'Không hút', bend: 'Vỡ vụn', current: 'Đèn không sáng', heat: 'Không đổi' } },
]
export const PARTS = [
  { id: 'body', name: 'Thân máy tiện', need: 'Nặng, chịu nén, giảm rung, dễ đúc', answer: 'iron', why: 'Gang xám đúc được hình lớn, chịu nén và giảm rung tốt.' },
  { id: 'shaft', name: 'Trục xe', need: 'Chịu uốn, xoắn, va đập', answer: 'steel', why: 'Thép vừa bền vừa dẻo; gang giòn sẽ gãy.' },
  { id: 'wire', name: 'Dây dẫn trong nhà', need: 'Dẫn điện tốt nhất, dẻo', answer: 'copper', why: 'Đồng dẫn điện tốt hơn nhôm, ít nóng hơn khi cùng cỡ dây.' },
  { id: 'spark', name: 'Phần cách điện của bu gi', need: 'Cách điện, chịu rất nóng', answer: 'ceramic', why: 'Nhựa sẽ chảy; gốm cách điện và chịu nhiệt.' },
]
export const nameOf = (id) => MATERIALS.find((item) => item.id === id)?.name || ''
/** 10 points a sample or part, 5 when it took a second try, 0 after that. */
export const tryPoints = (misses) => Math.max(0, 10 - 5 * misses)
/** The tests that tell two materials apart. */
export const telling = (first, second) => TESTS.filter((test) => {
  const [a, b] = [first, second].map((id) => MATERIALS.find((item) => item.id === id).results[test.id])
  return a !== b
}).map((test) => test.name)

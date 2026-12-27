import { isometricSignature, mirrorShape, viewsSignature } from '../utils/drawingGeometry'

// One grid unit is 10 mm. `cuts` are boxes [x0, x1, y0, y1, z0, z1] removed from the outer box.
export const DRAWING_OBJECTS = [
  { id: 'chu-l', level: 'Dễ', name: 'Khối chữ L', size: [5, 3, 4], cuts: [[2, 5, 0, 3, 1, 4]], note: 'Đế dày 10, phần đứng bên trái dày 20.', hint: 'Nhìn từ trái, phần đứng che mặt trên của đế: cạnh đó vẽ nét đứt.' },
  { id: 'bac-thang', level: 'Dễ', name: 'Khối bậc thang', size: [6, 3, 3], cuts: [[2, 6, 0, 3, 2, 3], [4, 6, 0, 3, 1, 2]], note: 'Ba bậc, mỗi bậc rộng 20, cao 10.', hint: 'Bậc cao nhất ở bên trái nên nhìn từ trái không thấy hai bậc thấp hơn.' },
  { id: 'ranh-doc', level: 'Dễ', name: 'Khối có rãnh dọc', size: [6, 4, 3], cuts: [[0, 6, 1, 3, 2, 3]], note: 'Rãnh rộng 20, sâu 10, chạy suốt chiều dài.', hint: 'Đáy rãnh bị thành trước che khi nhìn từ trước.' },
  { id: 'chu-u', level: 'Dễ', name: 'Khối chữ U', size: [6, 3, 4], cuts: [[2, 4, 0, 3, 1, 4]], note: 'Rãnh rộng 20, sâu 30, chạy suốt chiều rộng.', hint: 'Hình chiếu cạnh có một nét đứt ở độ cao đáy rãnh.' },
  { id: 'chu-t', level: 'Dễ', name: 'Khối chữ T', size: [6, 3, 4], cuts: [[0, 2, 0, 3, 0, 3], [4, 6, 0, 3, 0, 3]], note: 'Cánh ngang ở trên dày 10, thân đứng rộng 20.', hint: 'Nhìn từ trên, cánh ngang che thân: hai mặt bên của thân vẽ nét đứt.' },
  { id: 'cong', level: 'Dễ', name: 'Khối dạng cổng', size: [6, 3, 4], cuts: [[2, 4, 0, 3, 0, 3]], note: 'Lỗ cổng rộng 20, cao 30, thông từ trước ra sau.', hint: 'Lỗ cổng bị khuất cả khi nhìn từ trên và từ trái.' },
  { id: 'tam-lo', level: 'Trung bình', name: 'Tấm có lỗ vuông', size: [6, 4, 2], cuts: [[2, 4, 1, 3, 0, 2]], note: 'Lỗ vuông 20 × 20 ở giữa, thông suốt chiều cao.', hint: 'Lỗ thấy rõ ở hình chiếu bằng; hai hình còn lại vẽ thành lỗ bằng nét đứt.' },
  { id: 'l-khuyet', level: 'Trung bình', name: 'Giá chữ L có rãnh ở đế', size: [6, 4, 4], cuts: [[2, 6, 0, 4, 1, 4], [4, 6, 1, 3, 0, 1]], note: 'Đế có rãnh 20 × 20 hở ở đầu bên phải, thông suốt chiều dày đế.', hint: 'Nhìn từ trái, cả mặt trên của đế và hai thành rãnh đều khuất sau phần đứng.' },
  { id: 'gia-do', level: 'Trung bình', name: 'Giá đỡ (theo Hình 9.10)', size: [8, 4, 7], cuts: [[0, 6, 0, 4, 2, 7], [0, 2, 1, 3, 0, 2]], note: 'Khối chữ L, đế dày 20 có rãnh 20 × 20 hở ở đầu bên trái, thông suốt chiều dày đế. Kích thước làm tròn, bỏ lỗ tròn.', hint: 'Đáy rãnh bị đế che khi nhìn từ trước; nhìn từ trái thì thấy cả phần đứng ở phía sau.' },
  { id: 'cat-goc', level: 'Trung bình', name: 'Khối cắt góc', size: [5, 4, 4], cuts: [[3, 5, 0, 2, 2, 4]], note: 'Cắt bỏ góc trên, trước, bên phải: dài 20, rộng 20, cao 20.', hint: 'Nhìn từ trái không thấy chỗ cắt: vẽ nét đứt.' },
  { id: 'hai-bac', level: 'Trung bình', name: 'Khối bậc hai chiều', size: [6, 4, 4], cuts: [[0, 6, 0, 2, 2, 4], [4, 6, 2, 4, 3, 4]], note: 'Nửa trước cao 20. Nửa sau cao 40, riêng 20 bên phải chỉ cao 30.', hint: 'Mỗi chỗ đổi độ cao là một nét trên hình chiếu bằng.' },
  { id: 'chu-h', level: 'Trung bình', name: 'Khối chữ H', size: [6, 3, 4], cuts: [[2, 4, 0, 3, 0, 1], [2, 4, 0, 3, 3, 4]], note: 'Rãnh trên và rãnh dưới đều rộng 20, sâu 10, chạy suốt chiều rộng.', hint: 'Hình chiếu cạnh có hai nét đứt: đáy của hai rãnh.' },
  { id: 'goi-do', level: 'Khó', name: 'Gối đỡ có rãnh', size: [6, 4, 4], cuts: [[0, 1, 0, 4, 1, 4], [5, 6, 0, 4, 1, 4], [1, 5, 0, 1, 1, 4], [2, 4, 1, 4, 2, 4]], note: 'Đế dày 10. Thân đặt sát mặt sau, có rãnh rộng 20, sâu 20 từ trước ra sau.', hint: 'Bắt đầu từ đế, rồi thân, cuối cùng mới vẽ rãnh.' },
  { id: 'lo-ngang', level: 'Khó', name: 'Khối có lỗ ngang và rãnh', size: [6, 4, 4], cuts: [[2, 4, 0, 4, 1, 2], [0, 6, 1, 3, 3, 4]], note: 'Lỗ 20 × 10 thông từ trước ra sau; rãnh trên rộng 20, sâu 10 chạy suốt chiều dài.', hint: 'Lỗ và rãnh chạy theo hai hướng khác nhau, xét từng phần một.' },
  { id: 'lo-bac', level: 'Khó', name: 'Tấm có lỗ bậc', size: [6, 4, 3], cuts: [[1, 5, 1, 3, 2, 3], [2, 4, 1, 3, 0, 2]], note: 'Phần trên lỗ dài 40, rộng 20, sâu 10; phần dưới 20 × 20 thông suốt.', hint: 'Hình chiếu đứng có nét đứt hình bậc; đáy bậc là nét đứt nằm ngang.' },
]

export const findDrawingObject = (id) => DRAWING_OBJECTS.find((item) => item.id === id)

// The cutting plane is y = cut (in units), through the middle of the holes.
export const SECTION_TASKS = [
  { id: 'cat-tam-lo', object: 'tam-lo', cut: 2, hint: 'Phần rỗng của lỗ không gạch vật liệu.' },
  { id: 'cat-l-khuyet', object: 'l-khuyet', cut: 2, hint: 'Mặt phẳng cắt đi qua rãnh hở của đế; phía sau vẫn còn thành rãnh nhìn thấy.' },
  { id: 'cat-ranh', object: 'ranh-doc', cut: 2, hint: 'Cắt dọc giữa rãnh: phần vật liệu chỉ cao tới đáy rãnh, thành sau vẫn nhìn thấy.' },
  { id: 'cat-lo-ngang', object: 'lo-ngang', cut: 2, hint: 'Lỗ ngang là phần rỗng; phía trên là thành sau của rãnh, nhìn thấy nhưng không gạch.' },
  { id: 'cat-lo-bac', object: 'lo-bac', cut: 2, hint: 'Đáy bậc là nét liền đậm vì đã nhìn thấy sau khi cắt.' },
  { id: 'cat-hop', name: 'Hộp hở nắp', size: [6, 4, 4], cuts: [[1, 5, 1, 3, 1, 4]], cut: 2, note: 'Thành và đáy dày 10, lòng hộp dài 40, rộng 20, sâu 30.', hint: 'Mặt cắt có dạng chữ U; miệng hộp vẫn có cạnh của thành sau.' },
  { id: 'cat-hai-lo', name: 'Tấm hai lỗ', size: [6, 4, 3], cuts: [[1, 2, 1, 3, 0, 3], [4, 5, 1, 3, 1, 3]], cut: 2, note: 'Lỗ trái thông suốt; lỗ phải sâu 20, không thông.', hint: 'Lỗ không thông vẫn còn lớp vật liệu dày 10 ở đáy.' },
].map((task) => ({ ...findDrawingObject(task.object), ...task }))

/** Four pictures for "which object is this drawing": the right one and three that look and project differently. */
export function readingChoices(object) {
  const index = DRAWING_OBJECTS.indexOf(object)
  const cuts = object.cuts
  const variants = [
    mirrorShape(object, 0),
    mirrorShape(object, 1),
    { size: object.size, cuts: cuts.slice(0, -1) },
    { size: object.size, cuts: cuts.map(([x0, x1, y0, y1, z0, z1]) => [x0, x1, y0, y1, z0, z1 - z0 > 1 ? z1 - 1 : z1]) },
    { size: object.size, cuts: cuts.map(([x0, x1, y0, y1, z0, z1]) => [x0, x1 - x0 > 1 ? x1 - 1 : x1, y0, y1, z0, z1]) },
    ...DRAWING_OBJECTS.filter((item) => item !== object && String(item.size) === String(object.size)),
    ...DRAWING_OBJECTS.filter((item) => item !== object),
  ]
  const drawings = new Set([viewsSignature(object)])
  const pictures = new Set([isometricSignature(object)])
  const wrong = []
  variants.forEach((shape) => {
    if (wrong.length === 3 || !shape.cuts.length) return
    const drawing = viewsSignature(shape)
    const picture = isometricSignature(shape)
    if (drawings.has(drawing) || pictures.has(picture)) return
    drawings.add(drawing)
    pictures.add(picture)
    wrong.push({ size: shape.size, cuts: shape.cuts })
  })
  const correct = (index * 3 + 1) % 4
  wrong.splice(correct, 0, { size: object.size, cuts })
  return { choices: wrong, correct }
}

const pick = (random, list) => list[Math.floor(random() * list.length)]
const between = (random, min, max, step = 1) => min + step * Math.floor(random() * ((max - min) / step + 1))
const vn = (value) => String(Math.round(value * 1000) / 1000).replace('.', ',')

/** Number drills; each call makes a new question from `random` (0 ≤ n < 1). */
export const CALCULATIONS = [
  { id: 'ti-le-ve', lesson: 8, title: 'Từ kích thước thực ra kích thước vẽ', make: (random) => {
    const [a, b] = pick(random, [[1, 2], [1, 5], [1, 10], [2, 1], [5, 1]])
    const real = between(random, 2, 12) * 10
    return { prompt: `Cạnh thực dài ${real} mm, vẽ theo tỉ lệ ${a} : ${b}. Trên giấy phải kẻ đoạn dài bao nhiêu?`, answer: (real * a) / b, unit: 'mm', explain: `${real} × ${a} : ${b} = ${vn((real * a) / b)} mm. Chữ số kích thước vẫn ghi ${real}.` }
  } },
  { id: 'ti-le-thuc', lesson: 8, title: 'Từ hình vẽ ra kích thước thực', make: (random) => {
    const scale = pick(random, [2, 5, 10, 20, 50, 100])
    const drawn = between(random, 15, 90, 5)
    return { prompt: `Đo trên bản vẽ tỉ lệ 1 : ${scale} được ${drawn} mm. Kích thước thực là bao nhiêu?`, answer: drawn * scale, unit: 'mm', explain: `${drawn} × ${scale} = ${drawn * scale} mm.` }
  } },
  { id: 'khung-ve', lesson: 8, title: 'Kích thước khung bản vẽ', make: (random) => {
    const [name, width, height] = pick(random, [['A4 đặt đứng', 210, 297], ['A3 đặt ngang', 420, 297], ['A2 đặt ngang', 594, 420]])
    const across = random() < 0.5
    return { prompt: `Khổ ${name} (${width} × ${height}). Khung bản vẽ có ${across ? 'chiều ngang' : 'chiều đứng'} bao nhiêu?`, answer: across ? width - 30 : height - 20, unit: 'mm', explain: across ? `Mép trái chừa 20, mép phải chừa 10: ${width} − 30 = ${width - 30} mm.` : `Mép trên và mép dưới đều chừa 10: ${height} − 20 = ${height - 20} mm.` }
  } },
  { id: 'net-chu', lesson: 8, title: 'Chiều rộng nét chữ', make: (random) => {
    const [type, ratio, height] = pick(random, [['B', 10, 5], ['B', 10, 7], ['B', 10, 10], ['B', 10, 20], ['A', 14, 7], ['A', 14, 14]])
    return { prompt: `Chữ kiểu ${type}, khổ chữ ${height}. Nét chữ rộng bao nhiêu?`, answer: height / ratio, unit: 'mm', explain: `Kiểu ${type}: d = h/${ratio} = ${height}/${ratio} = ${vn(height / ratio)} mm.` }
  } },
  { id: 'hinh-thu-ba', lesson: 9, title: 'Kích thước hình chiếu thứ ba', make: (random) => {
    const [length, width, height] = [between(random, 5, 9) * 10, between(random, 2, 4) * 10, between(random, 1, 6) * 10]
    const across = random() < 0.5
    return { prompt: `Khối hộp có hình chiếu đứng ${length} × ${height} (ngang × cao), hình chiếu bằng ${length} × ${width} (ngang × dọc). ${across ? 'Chiều ngang' : 'Chiều cao'} của hình chiếu cạnh là bao nhiêu?`, answer: across ? width : height, unit: 'mm', explain: `Hình chiếu cạnh cho chiều rộng và chiều cao của vật thể: ${width} × ${height}.` }
  } },
  { id: 'thanh-ong', lesson: 10, title: 'Dải gạch vật liệu của ống', make: (random) => {
    const inner = between(random, 10, 40, 2)
    const wall = between(random, 3, 12)
    return { prompt: `Ống trụ Ø${inner + 2 * wall}, lỗ Ø${inner} thông suốt. Trên hình cắt qua trục, mỗi dải gạch vật liệu rộng bao nhiêu?`, answer: wall, unit: 'mm', explain: `(${inner + 2 * wall} − ${inner}) : 2 = ${wall} mm.` }
  } },
  { id: 'truc-do', lesson: 11, title: 'Độ dài cạnh trên hình chiếu trục đo', make: (random) => {
    const [length, width, height] = [between(random, 4, 9) * 10, between(random, 2, 6) * 10, between(random, 2, 6) * 10]
    const oblique = random() < 0.65
    return { prompt: `Hộp dài ${length}, rộng ${width}, cao ${height}. Trên hình chiếu trục đo ${oblique ? 'xiên góc cân' : 'vuông góc đều (lấy p = q = r = 1)'}, cạnh theo trục O′y′ vẽ dài bao nhiêu?`, answer: oblique ? width / 2 : width, unit: 'mm', explain: oblique ? `q = 0,5 nên ${width} × 0,5 = ${width / 2} mm.` : `q = 1 nên giữ nguyên ${width} mm.` }
  } },
  { id: 'buoc-ren', lesson: 13, title: 'Đọc kí hiệu ren', make: (random) => {
    const [diameter, pitch] = pick(random, [[10, 1.25], [12, 1.5], [16, 1.5], [20, 2], [24, 2]])
    const turns = between(random, 2, 12, 2)
    return { prompt: `Bu lông M${diameter} × ${vn(pitch)} (ren một đầu mối) quay ${turns} vòng trong đai ốc cố định. Bu lông tịnh tiến bao nhiêu?`, answer: pitch * turns, unit: 'mm', explain: `Mỗi vòng đi một bước ren: ${vn(pitch)} × ${turns} = ${vn(pitch * turns)} mm.` }
  } },
  { id: 'bang-ke', lesson: 14, title: 'Đếm chi tiết theo bảng kê', make: (random) => {
    const counts = [1, between(random, 1, 3), between(random, 2, 8, 2), between(random, 2, 8, 2)]
    return { prompt: `Bảng kê ghi: thân (${counts[0]}), nắp (${counts[1]}), bu lông (${counts[2]}), đai ốc (${counts[3]}). Sản phẩm có tất cả bao nhiêu chi tiết?`, answer: counts.reduce((sum, count) => sum + count, 0), unit: 'chi tiết', explain: `Cộng cột số lượng: ${counts.join(' + ')} = ${counts.reduce((sum, count) => sum + count, 0)}.` }
  } },
  { id: 'dien-tich', lesson: 15, title: 'Diện tích phòng trên mặt bằng', make: (random) => {
    const [length, width] = [between(random, 30, 60, 5) * 100, between(random, 20, 45, 5) * 100]
    return { prompt: `Phòng ngủ ghi kích thước ${length} × ${width} trên mặt bằng. Diện tích phòng là bao nhiêu?`, answer: (length * width) / 1e6, unit: 'm²', explain: `${vn(length / 1000)} m × ${vn(width / 1000)} m = ${vn((length * width) / 1e6)} m².` }
  } },
  { id: 'cad-tron', lesson: 16, title: 'Bán kính nhập vào lệnh Circle', make: (random) => {
    const diameter = between(random, 5, 60)
    return { prompt: `Bản vẽ ghi lỗ Ø${diameter}. Khi dùng lệnh Circle với tâm và bán kính, phải nhập số nào?`, answer: diameter / 2, unit: 'mm', explain: `Bán kính bằng nửa đường kính: ${diameter} : 2 = ${vn(diameter / 2)}.` }
  } },
]

export const parseNumber = (text) => {
  const clean = String(text).trim().replace(',', '.')
  return /^\d+(\.\d+)?$/.test(clean) ? Number(clean) : NaN
}

// Points of the criteria of each task add up to 10.
const NEAT = [2, 'Nét vẽ đúng loại, đều; bản vẽ sạch, có khung và khung tên']
export const PAPER_TASKS = [
  { id: '8a', lesson: 8, title: 'Khung bản vẽ và khung tên A4', minutes: 20, brief: 'Trên giấy A4 đặt đứng, vẽ khung bản vẽ, khung tên và viết chữ vào khung tên.', steps: ['Kẻ khung cách mép trái 20 mm, ba mép còn lại 10 mm.', 'Kẻ khung tên 140 × 32 mm ở góc phải phía dưới.', 'Kẻ mờ hai đường giới hạn chữ, viết chữ rồi tô đậm khung.'], criteria: [[3, 'Khung đúng 180 × 277 mm'], [3, 'Khung tên đúng 140 × 32 mm, đúng góc'], [2, 'Chữ đều, đúng khổ'], [2, 'Khung nét liền đậm, bản vẽ sạch']] },
  { id: '8b', lesson: 8, title: 'Bảng nét vẽ', minutes: 15, brief: 'Kẻ năm đoạn dài 100 mm, cách nhau 15 mm: liền đậm, liền mảnh, đứt mảnh, gạch dài chấm mảnh, lượn sóng. Ghi tên và một ứng dụng cạnh mỗi nét.', steps: ['Kẻ mờ năm đường dẫn.', 'Vẽ từng loại nét, giữ độ dài gạch và khe đều nhau.', 'Ghi tên và ứng dụng.'], criteria: [[5, 'Mỗi loại nét đúng: 1 điểm'], [3, 'Ứng dụng ghi đúng'], [2, 'Nét đậm rõ hơn nét mảnh, khoảng cách đều']] },
  { id: '8c', lesson: 8, title: 'Vẽ theo tỉ lệ và ghi kích thước', minutes: 25, brief: 'Tấm phẳng chữ nhật 160 × 100, có lỗ Ø40 ở chính giữa. Vẽ hình chiếu đứng theo tỉ lệ 1 : 2 và ghi kích thước.', steps: ['Tính kích thước vẽ: 80 × 50, lỗ Ø20.', 'Kẻ hai đường tâm bằng nét gạch dài chấm mảnh, vẽ đường bao và lỗ.', 'Kẻ đường gióng, đường kích thước; ghi 160, 100, Ø40.'], criteria: [[3, 'Hình đúng 80 × 50, lỗ Ø20 trên giấy'], [3, 'Ghi đúng trị số thực 160, 100, Ø40'], [2, 'Đường gióng, đường kích thước, mũi tên đúng quy định'], NEAT] },
  { id: '9a', lesson: 9, title: 'Ba hình chiếu của giá chữ L', minutes: 35, object: 'l-khuyet', brief: 'Vẽ ba hình chiếu vuông góc theo phương pháp chiếu góc thứ nhất, tỉ lệ 1 : 1.', steps: ['Vẽ mờ hộp bao ngoài của ba hình chiếu, gióng thẳng nhau.', 'Vẽ đế, phần đứng rồi rãnh.', 'Tô đậm cạnh thấy, vẽ nét đứt cho cạnh khuất, ghi kích thước.'], criteria: [[2, 'Đặt đúng vị trí ba hình, gióng thẳng'], [3, 'Đủ cạnh thấy'], [2, 'Đủ cạnh khuất, dùng nét đứt'], [1, 'Kích thước đủ, không trùng'], NEAT] },
  { id: '9b', lesson: 9, title: 'Ba hình chiếu của gối đỡ', minutes: 40, object: 'goi-do', brief: 'Vẽ ba hình chiếu vuông góc theo phương pháp chiếu góc thứ nhất, tỉ lệ 1 : 1, có ghi kích thước.', steps: ['Tách vật thể thành đế và thân có rãnh.', 'Vẽ từng phần trên cả ba hình cùng lúc.', 'Kiểm tra nét khuất của rãnh rồi hoàn thiện.'], criteria: [[2, 'Đặt đúng vị trí ba hình, gióng thẳng'], [3, 'Đủ cạnh thấy'], [2, 'Đủ cạnh khuất, dùng nét đứt'], [1, 'Kích thước đủ, không trùng'], NEAT] },
  { id: '9c', lesson: 9, title: 'Đo và vẽ một đồ vật trong nhà', minutes: 45, brief: 'Chọn bàn, ghế, kệ hoặc hộp bút. Đo kích thước thật, chọn tỉ lệ rồi vẽ ba hình chiếu.', steps: ['Đo dài, rộng, cao và các phần chính; ghi vào bảng.', 'Chọn tỉ lệ để ba hình nằm gọn trong khung 180 × 245 mm phía trên khung tên.', 'Vẽ ba hình chiếu và ghi kích thước thực.'], criteria: [[2, 'Có bảng số đo'], [2, 'Tỉ lệ hợp lí, dùng thống nhất'], [4, 'Ba hình đúng và gióng thẳng'], NEAT] },
  { id: '10a', lesson: 10, title: 'Hình cắt toàn bộ của ống trụ', minutes: 25, brief: 'Ống trụ Ø40, lỗ Ø20 thông suốt, cao 60. Vẽ hình cắt toàn bộ đi qua trục ở vị trí hình chiếu đứng và vẽ hình chiếu bằng, tỉ lệ 1 : 1.', steps: ['Kẻ đường tâm cho cả hai hình.', 'Hình chiếu bằng: hai đường tròn đồng tâm Ø40, Ø20; đánh dấu vị trí cắt A–A.', 'Hình cắt: khung 40 × 60, hai thành lỗ cách nhau 20; gạch hai dải rộng 10.'], criteria: [[3, 'Hình chiếu bằng và đường tâm đúng'], [3, 'Hình cắt đúng, thành lỗ nét liền đậm'], [2, 'Chỉ gạch vật liệu ở thành ống, có kí hiệu A–A'], NEAT] },
  { id: '10b', lesson: 10, title: 'Hình cắt của tấm có lỗ bậc', minutes: 35, object: 'lo-bac', brief: 'Vẽ hình chiếu bằng và hình cắt toàn bộ A–A bằng mặt phẳng đi giữa chiều rộng, tỉ lệ 1 : 1.', steps: ['Vẽ hình chiếu bằng, đánh dấu nét cắt và mũi tên hướng chiếu.', 'Tưởng tượng bỏ nửa trước, vẽ phần còn lại.', 'Gạch vật liệu phần bị cắt.'], criteria: [[3, 'Hình chiếu bằng đúng'], [3, 'Hình cắt đúng, đủ cạnh của bậc'], [2, 'Gạch vật liệu đúng chỗ, đủ kí hiệu A–A'], NEAT] },
  { id: '10c', lesson: 10, title: 'Mặt cắt rời của trục có rãnh then', minutes: 25, brief: 'Trục Ø30, dài 80, giữa trục có rãnh then rộng 8, sâu 4. Vẽ hình chiếu đứng (rãnh quay về phía trước) và mặt cắt rời qua rãnh.', steps: ['Vẽ hình chữ nhật 80 × 30 có đường tâm; vẽ rãnh.', 'Vẽ đường tròn Ø30, khoét rãnh 8 × 4 ở phía hướng về người nhìn.', 'Gạch vật liệu, tô đậm đường bao mặt cắt.'], criteria: [[3, 'Hình chiếu đứng và đường tâm đúng'], [3, 'Mặt cắt đúng vị trí và kích thước rãnh'], [2, 'Đường bao mặt cắt rời nét đậm, gạch vật liệu đều'], NEAT] },
  { id: '11a', lesson: 11, title: 'Trục đo vuông góc đều của khối cắt góc', minutes: 35, object: 'cat-goc', views: true, brief: 'Từ ba hình chiếu, vẽ hình chiếu trục đo vuông góc đều (p = q = r = 1).', steps: ['Dựng ba trục cách nhau 120°.', 'Vẽ mờ hộp bao 50 × 40 × 40.', 'Đo dọc trục để cắt góc 20 × 20 × 20; tẩy nét phụ, tô đậm.'], criteria: [[2, 'Ba trục đúng góc'], [2, 'Hộp bao đúng kích thước'], [4, 'Phần cắt đúng vị trí, các cạnh song song'], [2, 'Tẩy nét phụ, nét thấy đậm và đều']] },
  { id: '11b', lesson: 11, title: 'Trục đo xiên góc cân của khối chữ U', minutes: 30, object: 'chu-u', views: true, oblique: true, brief: 'Từ ba hình chiếu, vẽ hình chiếu trục đo xiên góc cân (p = r = 1; q = 0,5).', steps: ['Vẽ mặt trước chữ U đúng kích thước thật.', 'Từ các đỉnh kẻ các đoạn xiên 45°, dài 30 × 0,5 = 15.', 'Nối các đầu mút, tẩy cạnh khuất, tô đậm.'], criteria: [[3, 'Mặt trước đúng kích thước'], [3, 'Các cạnh xiên song song, dài 15'], [2, 'Bỏ đúng cạnh khuất'], [2, 'Nét đậm, sạch']] },
  { id: '11c', lesson: 11, title: 'Elip của lỗ tròn trên mặt trên', minutes: 30, brief: 'Hộp 60 × 60 × 20 có lỗ Ø40 thông suốt ở giữa mặt trên. Vẽ hình chiếu trục đo vuông góc đều.', steps: ['Vẽ hộp bao và hình thoi cạnh 40 ở giữa mặt trên.', 'Lấy trung điểm bốn cạnh hình thoi.', 'Vẽ elip nội tiếp đi qua bốn trung điểm (có thể thay bằng bốn cung tròn).'], criteria: [[3, 'Hộp bao đúng'], [2, 'Hình thoi đúng vị trí'], [3, 'Elip tiếp xúc bốn cạnh, trục dài nằm ngang'], [2, 'Nét đậm, sạch']] },
  { id: '12a', lesson: 12, title: 'Phối cảnh một điểm tụ của bậc thang', minutes: 30, object: 'bac-thang', brief: 'Vẽ phác hình chiếu phối cảnh một điểm tụ, mặt tranh song song với mặt trước.', steps: ['Vẽ đường chân trời và chọn điểm tụ F′.', 'Vẽ mặt trước của vật thể; nối các đỉnh với F′.', 'Chọn chiều sâu, kẻ các đường song song với mặt trước; tẩy nét phụ.'], criteria: [[2, 'Điểm tụ nằm trên đường chân trời'], [3, 'Mặt trước đúng dạng'], [3, 'Các cạnh theo chiều sâu cùng hướng về F′'], [2, 'Tẩy nét phụ, tô đậm']] },
  { id: '12b', lesson: 12, title: 'Hành lang lớp học', minutes: 35, brief: 'Phác hành lang trường nhìn thẳng dọc theo chiều dài: sàn, trần, hai bên tường, ít nhất ba cột hoặc cửa.', steps: ['Đặt đường chân trời ngang tầm mắt, điểm tụ ở giữa.', 'Kẻ bốn đường mép sàn, trần về điểm tụ.', 'Vẽ cột, cửa nhỏ dần và gần nhau dần khi ra xa.'], criteria: [[2, 'Đường chân trời, điểm tụ rõ'], [3, 'Mép sàn, trần cùng về điểm tụ'], [3, 'Cột, cửa thẳng đứng và nhỏ dần'], [2, 'Trình bày sạch']] },
  { id: '12c', lesson: 12, title: 'Ngôi nhà hai điểm tụ', minutes: 40, brief: 'Phác ngôi nhà dạng hộp nhìn từ góc nhà, dùng hai điểm tụ.', steps: ['Lấy hai điểm tụ xa nhau trên cùng đường chân trời.', 'Vẽ cạnh góc nhà gần nhất thẳng đứng.', 'Nối hai đầu cạnh với hai điểm tụ, giới hạn chiều dài hai mặt, thêm cửa.'], criteria: [[2, 'Hai điểm tụ cùng nằm trên đường chân trời'], [2, 'Các cạnh đứng thẳng đứng'], [4, 'Cạnh mỗi mặt và cửa đều về đúng điểm tụ'], [2, 'Trình bày sạch']] },
  { id: '13a', lesson: 13, title: 'Vẽ trục có ren ngoài', minutes: 25, answer: 'shaft', brief: 'Trục trơn đường kính 30, dài 50, có ren hệ mét: đường kính đỉnh 30, đường kính chân 25, phần ren dài 40. Vẽ hình chiếu đứng và hình chiếu cạnh nhìn vào đầu ren.', steps: ['Kẻ đường tâm; vẽ hình chữ nhật 50 × 30.', 'Vẽ hai đường chân ren cách nhau 25 (liền mảnh), đường giới hạn ren (liền đậm).', 'Hình chiếu cạnh: vòng đỉnh Ø30 kín, vòng chân Ø25 hở khoảng 1/4; ghi M30.'], criteria: [[2, 'Đường tâm và đường bao đúng'], [3, 'Đỉnh ren liền đậm, chân ren liền mảnh'], [2, 'Giới hạn ren đúng vị trí 40'], [1, 'Vòng chân ren hở khoảng 1/4'], NEAT] },
  { id: '13b', lesson: 13, title: 'Vẽ ống có ren trong', minutes: 30, answer: 'hole', brief: 'Ống trụ Ø40, lỗ Ø25, dài 60, có ren trong: đường kính chân 30, đường kính đỉnh 25, phần ren dài 35. Vẽ hình cắt toàn bộ qua trục và hình chiếu cạnh nhìn vào đầu ren.', steps: ['Kẻ đường tâm; vẽ hình chữ nhật 60 × 40 và lỗ Ø25.', 'Trong đoạn 35: đỉnh ren (Ø25) liền đậm, chân ren (Ø30) liền mảnh, kẻ giới hạn ren.', 'Gạch vật liệu tới đường đỉnh ren.'], criteria: [[2, 'Đường bao, đường tâm và lỗ đúng'], [3, 'Đỉnh ren ở trong liền đậm, chân ren ở ngoài liền mảnh'], [2, 'Giới hạn ren đúng vị trí 35'], [1, 'Gạch vật liệu tới đường đỉnh ren'], NEAT] },
  { id: '13c', lesson: 13, title: 'Mối ghép ren trục và lỗ', minutes: 30, brief: 'Vặn trục ở bài "Vẽ trục có ren ngoài" vào một lỗ ren suốt cùng loại của tấm dày 30, trục ăn hết chiều dày tấm. Vẽ hình cắt của mối ghép.', steps: ['Vẽ trục trước, trục đặc không gạch vật liệu khi cắt dọc.', 'Vẽ tấm; trong đoạn ăn khớp giữ nguyên nét của ren trục.', 'Gạch vật liệu tấm tới đường đỉnh của ren trục.'], criteria: [[3, 'Đoạn ăn khớp chỉ vẽ ren trục'], [3, 'Đúng nét đỉnh ren, chân ren'], [2, 'Không gạch trục, gạch đúng phần tấm'], NEAT] },
  { id: '14a', lesson: 14, title: 'Bản vẽ chi tiết của gối đỡ', minutes: 45, object: 'goi-do', brief: 'Lập bản vẽ chi tiết trên A4: vật liệu thép, tỉ lệ 1 : 1.', steps: ['Nêu công dụng, chọn hướng chiếu chính.', 'Bố trí ba hình chiếu, vẽ mờ rồi tô đậm.', 'Ghi kích thước, yêu cầu kĩ thuật (làm tù cạnh, mạ kẽm) và khung tên.'], criteria: [[4, 'Các hình biểu diễn đúng'], [2, 'Kích thước đủ để chế tạo'], [2, 'Có yêu cầu kĩ thuật và khung tên đủ mục'], [2, 'Nét vẽ đúng loại, bố cục cân đối']] },
  { id: '14b', lesson: 14, title: 'Lập bảng kê cho một đồ dùng', minutes: 30, brief: 'Quan sát một đồ dùng có ghép ren (kéo, đèn bàn, ghế gấp...). Phác hình, đánh số chi tiết và lập bảng kê gồm số thứ tự, tên gọi, số lượng, vật liệu.', steps: ['Quan sát bên ngoài, không tháo đồ dùng điện.', 'Phác hình chung, đánh số từng chi tiết nhìn thấy.', 'Lập bảng kê, ghi cách các chi tiết ghép với nhau.'], criteria: [[3, 'Hình phác rõ, đánh số đủ'], [4, 'Bảng kê đúng số lượng, có vật liệu'], [2, 'Nêu đúng kiểu mối ghép'], [1, 'Trình bày rõ']] },
  { id: '14c', lesson: 14, title: 'Phác sơ đồ lắp bộ giá đỡ con lăn', minutes: 35, brief: 'Bộ giá đỡ: tấm đỡ (1), giá đỡ (2), vít M10 × 30 (4), trục (1), đai ốc M22 (1), con lăn (1). Phác một hình thể hiện vị trí các chi tiết, đánh số và lập bảng kê.', steps: ['Vẽ tấm đỡ nằm ngang, hai giá đỡ đứng đối xứng.', 'Vẽ trục xuyên qua hai giá, con lăn ở giữa, đai ốc ở đầu trục.', 'Đánh số, lập bảng kê 6 dòng.'], criteria: [[4, 'Vị trí các chi tiết hợp lí'], [2, 'Đánh số khớp bảng kê'], [2, 'Bảng kê đủ 6 loại, 10 chi tiết'], NEAT] },
  { id: '15a', lesson: 15, title: 'Đọc mặt bằng nhà một tầng', minutes: 20, figure: 'plan', brief: 'Đọc mặt bằng và trả lời vào giấy: nhà có những phòng nào? Diện tích từng phòng và toàn nhà tính theo trục tường? Có mấy cửa đi, mấy cửa sổ? Muốn vào phòng làm việc phải đi qua phòng nào?', steps: ['Đọc tên phòng, dãy kích thước bên ngoài.', 'Đổi milimét ra mét rồi tính diện tích.', 'Đếm kí hiệu cửa.'], key: 'Khách 20,16 m²; ngủ 17,64 m²; bếp – ăn 14,4 m²; làm việc 8,1 m²; vệ sinh 4,5 m²; toàn nhà 9 × 7,2 = 64,8 m². Có 5 cửa đi, 5 cửa sổ. Từ cửa chính đi qua phòng khách, phòng ngủ rồi tới phòng làm việc.', criteria: [[2, 'Đủ năm phòng'], [4, 'Diện tích đúng'], [2, 'Đếm đúng cửa'], [2, 'Mô tả đúng đường đi']] },
  { id: '15b', lesson: 15, title: 'Mặt bằng lớp học', minutes: 45, brief: 'Đo lớp học của em (hoặc dùng số đo 9000 × 7200), vẽ mặt bằng tỉ lệ 1 : 50 trên A4, có cửa, bảng, bàn giáo viên và bàn học sinh.', steps: ['Đặt chiều dài lớp theo chiều đứng của giấy cho vừa khung; vẽ trục tường bằng nét gạch dài chấm mảnh, đánh số trục.', 'Vẽ tường, cửa đi, cửa sổ.', 'Bố trí bàn ghế, ghi kích thước.'], criteria: [[3, 'Đúng tỉ lệ: 9000 vẽ thành 180'], [3, 'Đúng kí hiệu tường, cửa'], [2, 'Kích thước theo trục đầy đủ'], NEAT] },
  { id: '15c', lesson: 15, title: 'Thiết kế nhà một tầng 90 m²', minutes: 60, brief: 'Vẽ mặt bằng ngôi nhà một tầng 90 m² gồm 2 phòng ngủ, 1 phòng sinh hoạt chung, 1 bếp ăn và 2 nhà vệ sinh. Tỉ lệ 1 : 100.', steps: ['Chọn kích thước bao, ví dụ 10 000 × 9000; chia phòng ra nháp.', 'Vẽ trục, tường, cửa.', 'Đặt thiết bị, ghi kích thước, lập bảng diện tích phòng.'], criteria: [[2, 'Đủ phòng, tổng diện tích 90 m²'], [3, 'Bố trí hợp lí, phòng nào cũng có lối vào'], [3, 'Đúng kí hiệu và kích thước'], NEAT] },
  { id: '16a', lesson: 16, title: 'CAD: tấm có lỗ và góc bo', minutes: 40, brief: 'Dùng phần mềm CAD vẽ tấm 80 × 50, lỗ Ø20 ở giữa, bốn góc bo R8. Xuất PDF tỉ lệ 1 : 1.', steps: ['Dùng Rectangle vẽ 80 × 50; bật bắt điểm (F3).', 'Dùng Circle, tâm ở giữa, bán kính 10; dùng Fillet bán kính 8 cho bốn góc.', 'Đặt nét, ghi kích thước, xuất PDF.'], criteria: [[4, 'Hình đúng kích thước'], [2, 'Bo đủ bốn góc R8'], [2, 'Đúng loại nét và kích thước'], [2, 'Tệp PDF đúng tỉ lệ']] },
  { id: '16b', lesson: 16, title: 'CAD: ba hình chiếu khối có rãnh', minutes: 45, object: 'ranh-doc', brief: 'Dùng phần mềm CAD vẽ ba hình chiếu của vật thể, tỉ lệ 1 : 1.', steps: ['Tạo ba lớp nét: thấy, khuất, kích thước.', 'Bật Ortho (F8), vẽ hình chiếu đứng rồi gióng sang hai hình còn lại.', 'Ghi kích thước, chèn khung tên, xuất PDF.'], criteria: [[4, 'Ba hình đúng và gióng thẳng'], [2, 'Cạnh khuất dùng nét đứt'], [2, 'Kích thước đủ'], [2, 'Có khung tên, xuất được PDF']] },
  { id: '16c', lesson: 16, title: 'CAD: đồ vật trong gia đình', minutes: 60, brief: 'Chọn một đồ vật đơn giản, đo và vẽ bản vẽ kĩ thuật bằng phần mềm CAD.', steps: ['Đo và phác tay trước.', 'Chọn số hình biểu diễn ít nhất mà vẫn đủ thông tin.', 'Vẽ, ghi kích thước, xuất PDF và nộp.'], criteria: [[2, 'Có hình phác và số đo'], [4, 'Hình biểu diễn đúng'], [2, 'Kích thước đủ, đúng'], [2, 'Đúng nét, có khung tên']] },
]

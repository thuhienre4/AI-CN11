// Fifteen labs of grades 6 to 9 that follow a practice, figure or procedure of the Kết nối tri thức books. `source` names
// that place. A lab is data: the kind of each mission chooses the bench in pages/BookLab.jsx, the rules are below.

const vn = (value, digits = 1) => value.toLocaleString('vi-VN', { maximumFractionDigits: digits })
const ask = (text, options, answer, why) => ({ text, options, answer, why })
// A step is [id, what to do, the hint when the student picks another one in its place]; a trap is [id, text, why not]

export const CLOTHES = {
  wash: [['machine', 'Giặt máy 40 °C'], ['hand', 'Giặt tay'], ['dry', 'Giặt khô']],
  iron: [[0, 'Không là'], [1, 'Là nhiệt độ thấp (1 chấm)'], [2, 'Là nhiệt độ vừa (2 chấm)'], [3, 'Là nhiệt độ cao (3 chấm)']],
  drying: [['tumble', 'Sấy bằng máy'], ['line', 'Không sấy, phơi khô']],
}

export const FISH_PLAN = {
  fish: { label: 'Cá', options: [['guppy', '10 con bảy màu', 100, 20], ['gold', '4 con cá vàng', 160, 80], ['dragon', '1 con cá rồng', 2000, 200]] },
  tank: { label: 'Bể', options: [['small', 'Bể 40 lít', 350, 40], ['medium', 'Bể 80 lít', 900, 80], ['large', 'Bể 200 lít', 2500, 200]] },
  filter: { label: 'Lọc, sục khí', options: [['none', 'Không dùng', 0, 0], ['mini', 'Lọc nhỏ, tới 40 lít', 150, 40], ['hang', 'Lọc treo, tới 100 lít', 300, 100], ['box', 'Lọc thùng, tới 300 lít', 900, 300]] },
  food: { label: 'Thức ăn cả năm', options: [['no', 'Chưa tính', 0], ['yes', '20 nghìn × 12 tháng', 240]] },
  care: { label: 'Phòng, trị bệnh và điện, nước', options: [['no', 'Chưa tính', 0], ['yes', '25 nghìn × 12 tháng', 300]] },
}

export const BREAKERS = [6, 10, 16, 20, 25, 32]

// Hình 5.3: the source reaches the board, two lamps share one line, two fans share another
export const COST_ITEMS = [
  { id: 'fan', name: 'Quạt trần', unit: 'cái', price: 859000, count: 2 },
  { id: 'lamp', name: 'Bóng đèn LED', unit: 'cái', price: 63000, count: 2 },
  { id: 'socket', name: 'Ổ cắm điện', unit: 'cái', price: 50000, count: 1 },
  { id: 'switch', name: 'Công tắc', unit: 'cái', price: 27000, count: 2 },
  { id: 'breaker', name: 'Aptomat hai cực', unit: 'cái', price: 90000, count: 1 },
  { id: 'wire25', name: 'Dây 2 × 2,5 mm²', unit: 'm', price: 15900, count: 7 },
  { id: 'wire15', name: 'Dây 2 × 1,5 mm²', unit: 'm', price: 9800, count: 35 },
]
export const COST_TOTAL = COST_ITEMS.reduce((sum, item) => sum + item.price * item.count, 0)

// Terminals are [id, x, y, label]. A part joins its two terminals: fuse and switch always or by position, a lamp never.
const SERIES = {
  terminals: [['plus', 60, 225, '+'], ['minus', 60, 275, '−'], ['f1', 60, 70, ''], ['f2', 130, 70, ''], ['s1', 210, 70, ''], ['s2', 280, 70, ''], ['l1', 290, 180, ''], ['l2', 290, 260, '']],
  poles: ['plus', 'minus'], fuse: ['f1', 'f2'], positions: [['off', 'Mở công tắc', []], ['on', 'Đóng công tắc', [['s1', 's2']]]], lamps: [['lamp', 'l1', 'l2']],
  parts: [['battery', 30, 250, 'Ắc quy'], ['fuse', 95, 70, 'Cầu chì'], ['switch', 245, 70, 'Công tắc'], ['lamp', 290, 220, 'Bóng đèn']],
  lit: { off: [], on: ['lamp'] },
}
const PARALLEL = {
  ...SERIES,
  terminals: [...SERIES.terminals.filter(([id]) => !id.startsWith('l')), ['l1', 200, 160, ''], ['l2', 200, 240, ''], ['m1', 300, 160, ''], ['m2', 300, 240, '']],
  lamps: [['lamp', 'l1', 'l2'], ['fan', 'm1', 'm2']],
  parts: [...SERIES.parts.slice(0, 3), ['lamp', 200, 200, 'Bóng đèn'], ['fan', 300, 200, 'Quạt điện']],
  lit: { off: [], on: ['lamp', 'fan'] },
}
const TWO_LAMPS = {
  terminals: [['A', 35, 60, 'A'], ['O', 35, 290, 'O'], ['f1', 90, 60, ''], ['f2', 160, 60, ''], ['com', 205, 130, 'chung'], ['t1', 265, 100, '1'], ['t2', 265, 160, '2'], ['a1', 130, 200, ''], ['a2', 130, 260, ''], ['b1', 290, 200, ''], ['b2', 290, 260, '']],
  poles: ['A', 'O'], fuse: ['f1', 'f2'], positions: [['one', 'Gạt sang 1', [['com', 't1']]], ['two', 'Gạt sang 2', [['com', 't2']]]], lamps: [['d1', 'a1', 'a2'], ['d2', 'b1', 'b2']],
  parts: [['fuse', 125, 60, 'Cầu chì'], ['switch3', 235, 130, 'Công tắc ba cực'], ['lamp', 130, 230, 'Đèn 1'], ['lamp', 290, 230, 'Đèn 2']],
  lit: { one: ['d1'], two: ['d2'] }, names: { d1: 'đèn 1', d2: 'đèn 2' },
}

export const TERMINAL_NAMES = {
  plus: 'Ắc quy, cực +', minus: 'Ắc quy, cực −', A: 'Dây pha A', O: 'Dây trung tính O', f1: 'Cầu chì, đầu 1', f2: 'Cầu chì, đầu 2', s1: 'Công tắc, đầu 1', s2: 'Công tắc, đầu 2',
  l1: 'Bóng đèn, đầu 1', l2: 'Bóng đèn, đầu 2', m1: 'Quạt, đầu 1', m2: 'Quạt, đầu 2', com: 'Công tắc ba cực, cực chung', t1: 'Công tắc ba cực, cực 1', t2: 'Công tắc ba cực, cực 2',
  a1: 'Đèn 1, đầu 1', a2: 'Đèn 1, đầu 2', b1: 'Đèn 2, đầu 1', b2: 'Đèn 2, đầu 2',
}

export const BOOK_LABS = {
  // ------------------------------------------------------------------------------------------------ Lớp 6
  'xay-nha': { title: 'Xây một ngôi nhà', lessonId: 60102, missions: [
    { id: 'mortar', kind: 'set', scene: 'mixer', name: 'Trộn vữa xây tường', task: 'Chọn đúng các thứ để trộn vữa.', source: 'Bài 2, mục Vật liệu',
      items: [['cement', 'Xi măng'], ['sand', 'Cát'], ['water', 'Nước'], ['wood', 'Gỗ', 'Gỗ làm khung, cửa, nội thất.'], ['tile', 'Ngói', 'Ngói để lợp mái.'], ['glass', 'Kính', 'Kính làm cửa sổ.']], need: ['cement', 'sand', 'water'], good: 'Xi măng, cát và nước tạo thành vữa.',
      ask: ask('Gạch, xi măng, kính thuộc nhóm vật liệu nào?', ['Tự nhiên', 'Nhân tạo', 'Phế liệu'], 1, 'Chúng do con người sản xuất. Gỗ, tre, đá, cát là vật liệu tự nhiên.') },
    { id: 'rough', kind: 'steps', scene: 'house', name: 'Thi công thô', task: 'Bản thiết kế đã xong. Dựng nhà theo đúng thứ tự.', source: 'Bài 2, mục Thi công thô',
      steps: [['base', 'Làm móng nhà', 'Nhà phải có chỗ đứng vững trước.'], ['frame', 'Làm khung tường', 'Móng đã xong, cần khung chịu lực.'], ['wall', 'Xây tường', 'Khung đã có, lấp kín các ô khung.'], ['floor', 'Cán nền', 'Tường xong thì làm phẳng nền.'], ['roof', 'Làm mái', 'Nhà còn hở phía trên.'], ['door', 'Lắp khung cửa', 'Còn chỗ trống ở cửa.'], ['pipe', 'Làm đường ống nước, đường điện', 'Trước khi trát tường phải đi dây và ống.']],
      traps: [['paint', 'Sơn tường', 'Sơn thuộc bước hoàn thiện, sau thi công thô.']],
      ask: ask('Ba bước chính khi xây nhà là', ['Thi công thô, thiết kế, hoàn thiện', 'Thiết kế, thi công thô, hoàn thiện', 'Hoàn thiện, thiết kế, thi công thô'], 1, 'Có bản thiết kế rồi mới thi công, cuối cùng là hoàn thiện.') },
    { id: 'finish', kind: 'steps', scene: 'house', built: true, name: 'Hoàn thiện', task: 'Làm nhà đẹp và dùng được.', source: 'Bài 2, mục Hoàn thiện',
      steps: [['paint', 'Trát và sơn tường', 'Tường còn trơ gạch.'], ['tile', 'Lát nền', 'Nền còn là lớp xi măng.'], ['device', 'Lắp thiết bị điện, nước và nội thất', 'Nhà chưa có đèn, bàn ghế.']],
      traps: [['base', 'Đào lại móng', 'Móng làm từ bước thi công thô.']],
      ask: ask('Vì sao lắp đèn, bàn ghế sau cùng?', ['Để không bị bẩn, hỏng khi trát và lát', 'Vì chúng rẻ nhất', 'Vì chúng nặng nhất'], 0, 'Trát, sơn, lát nền gây nhiều bụi bẩn.') },
  ] },
  'sa-lat': { title: 'Làm sa-lát hoa quả', lessonId: 60202, note: 'Dùng dao thật phải có người lớn ở bên.', missions: [
    { id: 'goods', kind: 'set', scene: 'basket', name: 'Chuẩn bị nguyên liệu', task: 'Chọn nguyên liệu cho món sa-lát hoa quả 3–4 người.', source: 'Bài 5, Thực hành',
      items: [['apple', 'Táo'], ['pineapple', 'Dứa'], ['cucumber', 'Dưa chuột'], ['tomato', 'Cà chua bi'], ['lettuce', 'Xà lách'], ['milk', 'Sữa đặc, mật ong'], ['mayo', 'Sốt mai-o-ne'], ['meat', 'Thịt sống', 'Món này không dùng nhiệt: thịt sống không an toàn.'], ['oil', 'Dầu rán', 'Món này không rán.'], ['rice', 'Gạo', 'Gạo phải nấu chín.']], need: ['apple', 'pineapple', 'cucumber', 'tomato', 'lettuce', 'milk', 'mayo'], good: 'Đủ nguyên liệu: quả, rau và nước sốt.',
      ask: ask('Sa-lát hoa quả thuộc nhóm món nào?', ['Chế biến có dùng nhiệt', 'Chế biến không dùng nhiệt', 'Muối chua'], 1, 'Chỉ sơ chế rồi trộn, nên nguyên liệu phải thật sạch.') },
    { id: 'make', kind: 'steps', scene: 'salad', name: 'Làm món ăn', task: 'Sơ chế, trộn rồi trình bày.', source: 'Bài 5, Thực hành: 3 bước',
      steps: [['wash', 'Rửa sạch quả và từng lá xà lách', 'Nguyên liệu còn bẩn.'], ['cut', 'Gọt vỏ, bỏ hạt, thái miếng vừa ăn', 'Quả còn nguyên.'], ['sauce', 'Trộn sữa đặc, mật ong, sốt, đường vào bát to', 'Cần có nước sốt trong bát trước.'], ['mix', 'Cho quả vào bát sốt, đảo đều', 'Quả chưa ngấm sốt.'], ['leaf', 'Xếp lá xà lách lên đĩa', 'Đĩa còn trống, lá xà lách lót dưới cùng.'], ['serve', 'Cho sa-lát lên trên, trang trí', 'Món ăn vẫn ở trong bát.']],
      traps: [['boil', 'Luộc chín hoa quả', 'Món này không dùng nhiệt; luộc làm mất vitamin.']],
      ask: ask('Vì sao rửa quả trước khi gọt, thái?', ['Để quả ngọt hơn', 'Để bẩn không dính vào phần ăn và đỡ mất vitamin', 'Để quả mềm ra'], 1, 'Thái rồi mới rửa làm vitamin tan theo nước.') },
  ] },
  'giat-la': { title: 'Giặt, là theo nhãn áo', lessonId: 60302, note: 'Kí hiệu chăm sóc vải dùng trên nhãn quần áo. Bàn là rất nóng: làm cùng người lớn.', missions: [
    { id: 'cotton', kind: 'label', name: 'Áo sơ mi vải bông', task: 'Đọc nhãn rồi chọn cách giặt, làm khô, là.', source: 'Bài 8, Bảng 8.2', colour: '#dbeafe', want: { wash: 'machine', drying: 'tumble', iron: 3 },
      ask: ask('Trước khi là áo vải bông nên làm gì?', ['Phun nước làm ẩm vải', 'Bôi xà phòng', 'Gấp áo lại'], 0, 'Vải hơi ẩm dễ phẳng hơn.') },
    { id: 'wool', kind: 'label', name: 'Áo len', task: 'Đọc nhãn rồi chọn cách giặt, làm khô, là.', source: 'Bài 8, Bảng 8.2', colour: '#fecaca', want: { wash: 'dry', drying: 'line', iron: 2 },
      ask: ask('Giặt khô là', ['giặt rồi phơi nắng', 'làm sạch vết bẩn bằng hóa chất, không dùng nước', 'giặt bằng nước lạnh'], 1, 'Dùng cho len, tơ tằm, da, lông vũ.') },
    { id: 'nylon', kind: 'label', name: 'Áo khoác sợi tổng hợp', task: 'Đọc nhãn rồi chọn cách giặt, làm khô, là.', source: 'Bài 8, Bảng 8.2', colour: '#bbf7d0', want: { wash: 'hand', drying: 'line', iron: 1 },
      ask: ask('Là xong, việc đầu tiên là', ['cất bàn là vào tủ', 'rút phích cắm, dựng bàn là cho nguội', 'úp bàn là lên cầu là'], 1, 'Chờ nguội rồi mới cất.') },
  ] },
  'noi-com-bep': { title: 'Nấu cơm, dùng bếp hồng ngoại', lessonId: 60403, note: 'Cắm điện và nấu ăn thật phải có người lớn.', missions: [
    { id: 'rice', kind: 'steps', scene: 'cooker', name: 'Nấu cơm bằng nồi cơm điện', task: 'Làm theo đúng thứ tự để nồi bền và an toàn.', source: 'Bài 12, mục Sử dụng',
      steps: [['water', 'Vo gạo, đong nước trong nồi nấu', 'Trong nồi chưa có gạo và nước.'], ['dry', 'Lau khô mặt ngoài nồi nấu', 'Mặt ngoài nồi nấu còn ướt.'], ['plate', 'Kiểm tra, làm sạch mâm nhiệt', 'Xem mâm nhiệt có dính hạt cơm không.'], ['seat', 'Đặt nồi nấu khít vào thân nồi, đóng nắp', 'Nồi nấu còn ở ngoài.'], ['plug', 'Cắm điện', 'Nồi chưa có điện.'], ['cook', 'Bật nút nấu', 'Đèn nấu chưa sáng.']],
      traps: [['cloth', 'Lấy khăn phủ kín van thoát hơi', 'Bịt van thoát hơi rất nguy hiểm.']],
      ask: ask('Cơm cạn nước, nồi tự chuyển sang', ['tắt hẳn', 'chế độ giữ ấm', 'nấu mạnh hơn'], 1, 'Nồi giảm nhiệt để giữ cơm ấm.') },
    { id: 'stove', kind: 'steps', scene: 'stove', name: 'Nấu lẩu trên bếp hồng ngoại', task: 'Chuẩn bị, bật, rồi tắt bếp đúng cách.', source: 'Bài 13, mục Sử dụng và Hình 13.3',
      steps: [['clean', 'Kiểm tra, làm sạch mặt bếp', 'Mặt bếp còn bẩn.'], ['pot', 'Đặt nồi phù hợp lên bếp', 'Trên bếp chưa có nồi.'], ['plug', 'Cấp điện cho bếp', 'Bếp chưa có điện.'], ['on', 'Nhấn nút nguồn', 'Bảng điều khiển chưa sáng.'], ['mode', 'Chọn chế độ lẩu, chỉnh nhiệt độ', 'Bếp đã bật nhưng chưa chọn chế độ.'], ['off', 'Nấu xong, nhấn nút nguồn để tắt', 'Lẩu đã chín.']],
      traps: [['touch', 'Sờ mặt bếp xem nóng chưa', 'Không chạm mặt bếp khi đang nấu hoặc vừa nấu xong.']],
      ask: ask('Vừa tắt bếp, muốn lau mặt bếp thì', ['lau ngay cho dễ sạch', 'chờ nguội, dùng khăn mềm', 'dội nước lạnh'], 1, 'Mặt bếp còn rất nóng; nước lạnh có thể làm nứt kính.') },
  ] },
  // ------------------------------------------------------------------------------------------------ Lớp 7
  'giam-canh': { title: 'Giâm cành, chiết cành', lessonId: 70105, note: 'Dùng dao, kéo thật phải có người lớn hướng dẫn.', missions: [
    { id: 'branch', kind: 'pick', scene: 'branches', name: 'Chọn cành giâm', task: 'Chọn một cành để giâm.', source: 'Bài 5, bước 1',
      options: [['young', 'Cành A', 'Cành non, mềm: dễ thối khi giâm.'], ['ripe', 'Cành B', 'Cành bánh tẻ, khỏe, có đủ mắt: dễ ra rễ.'], ['old', 'Cành C', 'Cành già, vỏ nứt: khó ra rễ.'], ['sick', 'Cành D', 'Cành bị sâu, bệnh: cây con cũng bệnh.']], best: 'ripe',
      ask: ask('Cành bánh tẻ là cành', ['không quá non, không quá già', 'dài nhất trên cây', 'đang ra hoa'], 0, 'Đủ chất dinh dưỡng mà vẫn dễ ra rễ.') },
    { id: 'plant', kind: 'steps', scene: 'cutting', name: 'Quy trình giâm cành', task: 'Làm theo thứ tự.', source: 'Bài 5, 5 bước giâm cành',
      steps: [['choose', 'Chọn cành giâm', 'Chưa có cành.'], ['cut', 'Cắt vát gốc cành, tỉa bớt lá', 'Cành còn dài, nhiều lá.'], ['dip', 'Xử lí: nhúng gốc vào thuốc kích thích ra rễ', 'Gốc cành chưa được xử lí.'], ['stick', 'Cắm cành vào đất ẩm', 'Cành còn ở ngoài.'], ['care', 'Chăm sóc: tưới nước giữ ẩm', 'Đất sắp khô.']],
      traps: [['pull', 'Nhổ cành lên xem rễ mỗi ngày', 'Động vào cành làm đứt rễ non.']],
      ask: ask('Cắt bớt lá trên cành giâm để', ['cành nhẹ hơn', 'giảm thoát hơi nước', 'cành đẹp hơn'], 1, 'Cành chưa có rễ nên rất dễ héo.') },
    { id: 'layer', kind: 'steps', scene: 'layering', name: 'Chiết cành', task: 'Cho cành ra rễ ngay trên cây mẹ.', source: 'Bài 5, mục Chiết cành',
      steps: [['choose', 'Chọn cành khỏe trên cây mẹ', 'Chưa chọn cành.'], ['ring', 'Tách một khoanh vỏ', 'Vỏ cành còn nguyên.'], ['dip', 'Bôi thuốc kích thích ra rễ', 'Chỗ tách vỏ chưa có thuốc.'], ['soil', 'Bó hỗn hợp đất quanh chỗ tách vỏ', 'Rễ cần đất ẩm để mọc.'], ['wrap', 'Bọc ni lông, buộc chặt hai đầu', 'Bầu đất sẽ khô và rơi.'], ['cutoff', 'Khi ra rễ, cắt khỏi cây mẹ đem trồng', 'Bầu đất đã đầy rễ.']],
      traps: [['early', 'Cắt cành khỏi cây mẹ ngay', 'Cành chưa có rễ sẽ chết.']],
      ask: ask('Điểm chung của giâm, chiết, ghép là', ['đều cần hạt', 'cây con giống cây mẹ cho cành', 'đều trồng trong nước'], 1, 'Cây con tạo ra từ bộ phận sinh dưỡng của cây mẹ.') },
  ] },
  'trong-rung': { title: 'Trồng cây rừng', lessonId: 70202, missions: [
    { id: 'pot', kind: 'steps', scene: 'forest', name: 'Trồng cây con có bầu', task: 'Hố đã đào và bón lót. Trồng cây theo 6 bước.', source: 'Bài 8, Hình 8.1',
      steps: [['hole', 'Tạo lỗ trong hố, sâu hơn chiều cao bầu', 'Chưa có chỗ đặt bầu.'], ['bag', 'Rạch bỏ vỏ bầu', 'Vỏ bầu sẽ chặn rễ.'], ['put', 'Đặt bầu vào lỗ', 'Cây còn ở ngoài.'], ['press1', 'Lấp và nén đất lần 1', 'Quanh bầu còn trống.'], ['press2', 'Lấp và nén đất lần 2', 'Đất mới lấp một nửa.'], ['mound', 'Vun gốc', 'Mặt đất quanh gốc chưa cao.']],
      traps: [['rinse', 'Rửa sạch đất khỏi rễ', 'Bầu đất giữ rễ nguyên vẹn, không được rửa.']],
      ask: ask('Vun gốc để làm gì?', ['Khi đất lún, gốc không bị đọng nước', 'Cho cây đẹp', 'Để dễ nhổ cây'], 0, 'Đất lún xuống là vừa bằng miệng hố.') },
    { id: 'bare', kind: 'steps', scene: 'forest', bare: true, name: 'Trồng cây con rễ trần', task: 'Cây không có bầu đất. Trồng theo 5 bước.', source: 'Bài 8, Hình 8.2',
      steps: [['hole', 'Đào hố trồng cây', 'Chưa có hố.'], ['put', 'Đặt cây vào hố', 'Cây còn ở ngoài.'], ['press1', 'Lấp đất kín gốc cây', 'Rễ còn hở.'], ['press2', 'Nén đất', 'Đất còn xốp, cây dễ đổ.'], ['mound', 'Vun gốc', 'Mặt đất quanh gốc chưa cao.']],
      traps: [['bag', 'Rạch vỏ bầu', 'Cây rễ trần không có bầu.']],
      ask: ask('Cây con có bầu có lợi gì hơn?', ['Nhẹ, dễ chở hơn', 'Bộ rễ nguyên vẹn nên dễ sống', 'Không cần đào hố'], 1, 'Bù lại, bầu đất nặng, khó vận chuyển.') },
  ] },
  'chuan-bi-ao': { title: 'Chuẩn bị ao, thả cá giống', lessonId: 70402, missions: [
    { id: 'pond', kind: 'steps', scene: 'pond', name: 'Chuẩn bị ao nuôi', task: 'Vụ cũ đã xong. Làm ao sạch để nuôi vụ mới.', source: 'Bài 15, mục Chuẩn bị ao nuôi',
      steps: [['drain', 'Tát cạn ao', 'Ao còn đầy nước.'], ['catch', 'Bắt sạch cá còn sót', 'Dưới đáy còn cá.'], ['mud', 'Hút bùn, làm vệ sinh ao', 'Đáy ao nhiều bùn đen.'], ['lime', 'Rắc vôi khử trùng', 'Mầm bệnh còn trong đáy ao.'], ['sun', 'Phơi đáy ao', 'Đáy ao còn ướt.'], ['fill', 'Lấy nước mới vào ao', 'Ao đã sạch nhưng chưa có nước.']],
      traps: [['stock', 'Thả cá ngay', 'Ao chưa sạch, cá dễ bệnh.']],
      ask: ask('Rắc vôi đáy ao có tác dụng gì?', ['Làm nước ấm', 'Diệt mầm bệnh, giảm phèn', 'Làm thức ăn cho cá'], 1, 'Vôi khử trùng và khử chua đáy ao.') },
    { id: 'release', kind: 'steps', scene: 'pond', filled: true, name: 'Thả cá giống', task: 'Cá giống vừa chở về trong túi.', source: 'Bài 15, mục Thả cá giống',
      steps: [['float', 'Ngâm túi cá trong ao 15–20 phút', 'Nước trong túi và ngoài ao khác nhiệt độ.'], ['open', 'Mở túi, cho nước ao vào từ từ', 'Cá cần quen nước ao.'], ['swim', 'Nghiêng túi cho cá tự bơi ra', 'Cá đã quen nước.']],
      traps: [['throw', 'Đổ mạnh cá xuống ao', 'Cá bị sốc và xây xát.']],
      ask: ask('Ngâm túi cá trước khi thả để', ['rửa túi', 'cá không bị sốc nhiệt', 'cá ngủ'], 1, 'Nhiệt độ trong túi bằng dần nhiệt độ nước ao.') },
  ] },
  'be-ca': { title: 'Lập kế hoạch nuôi cá cảnh', lessonId: 70403, note: 'Giá chỉ là ví dụ. Em hãy hỏi giá thật ở cửa hàng gần nhà.', missions: [
    { id: 'viet', kind: 'plan', name: 'Bể cá vàng của Việt', task: 'Việt có 3 triệu đồng và thích cá vàng. Chọn đủ đồ và tính chi phí năm đầu.', source: 'Bài 16, tình huống của bạn Việt', budget: 3000, fish: 'gold',
      ask: ask('Chi phí nào em dễ quên nhất khi lập kế hoạch?', ['Mua bể', 'Mua cá', 'Thức ăn, điện, nước cho cả năm'], 2, 'Các khoản nhỏ hằng tháng cộng lại khá lớn.') },
    { id: 'small', kind: 'plan', name: 'Bể nhỏ giá 1,2 triệu', task: 'Chỉ có 1,2 triệu đồng. Cá phải đủ chỗ bơi và có lọc.', source: 'Bài 16, lập kế hoạch nuôi cá cảnh', budget: 1200,
      ask: ask('Nước máy nên để 1–2 ngày trước khi thả cá để', ['bay bớt clo', 'nước lạnh hơn', 'nước có màu'], 0, 'Clo khử trùng trong nước máy có hại cho cá.') },
  ] },
  // ------------------------------------------------------------------------------------------------ Lớp 8
  'doc-ban-ve': { title: 'Đọc bản vẽ gối đỡ, bộ giá đỡ', lessonId: 80103, missions: [
    { id: 'part', kind: 'read', scene: 'support', name: 'Đọc bản vẽ chi tiết: gối đỡ', task: 'Đọc theo bốn bước của Bảng 3.1.', source: 'Bài 3, Hình 3.6',
      fields: [['title', 'Khung tên: vật liệu và tỉ lệ', ['Thép, 1:1', 'Gang, 1:1', 'Thép, 1:2'], 0], ['views', 'Hình biểu diễn', ['Chỉ hình chiếu đứng', 'Hình chiếu đứng và hình chiếu bằng', 'Hình chiếu bằng và hình cắt'], 1], ['size', 'Kích thước chung dài × rộng × cao', ['50 × 25 × 25', '30 × 25 × 10', '50 × 30 × 20'], 0], ['hole', 'Đường kính lỗ', ['Ø10', 'Ø25', 'Ø20'], 2], ['note', 'Yêu cầu kĩ thuật', ['Sơn đỏ', 'Làm tù cạnh, mạ kẽm', 'Đánh bóng'], 1]],
      ask: ask('Bản vẽ chi tiết dùng để', ['chế tạo và kiểm tra chi tiết', 'lắp ráp sản phẩm', 'xây nhà'], 0, 'Bản vẽ lắp mới dùng để lắp ráp.') },
    { id: 'assembly', kind: 'read', scene: 'frame', name: 'Đọc bản vẽ lắp: bộ giá đỡ', task: 'Xem bảng kê trước, rồi tới kích thước.', source: 'Bài 4, Hình 4.8',
      fields: [['title', 'Khung tên: tỉ lệ', ['1:1', '1:2', '2:1'], 1], ['list', 'Bảng kê: số lượng giá đỡ', ['1', '2', '4'], 1], ['size', 'Kích thước chung dài × rộng × cao', ['270 × 40 × 158', '360 × 19 × 81', '360 × 40 × 158'], 2], ['gap', 'Khoảng cách hai hàng lỗ vít', ['270', '81', '360'], 0]],
      ask: ask('Phần nào có trong bản vẽ lắp mà bản vẽ chi tiết không có?', ['Khung tên', 'Kích thước', 'Bảng kê'], 2, 'Bảng kê ghi tên và số lượng các chi tiết.') },
    { id: 'join', kind: 'steps', scene: 'joining', name: 'Lắp bộ giá đỡ', task: 'Lắp ba loại chi tiết theo bản vẽ.', source: 'Bài 4, Bảng 4.1: lắp 1 – 2 – 3',
      steps: [['base', 'Đặt đế (1)', 'Cần một mặt đỡ trước.'], ['stand', 'Gắn hai giá đỡ (2) lên đế', 'Trục cần có hai giá để đỡ.'], ['shaft', 'Lắp trục (3) vào hai giá', 'Chỉ còn lại trục.']],
      traps: [['weld', 'Hàn liền trục với đế', 'Bản vẽ không có mối hàn; bộ giá đỡ tháo được.']],
      ask: ask('Tháo bộ giá đỡ theo thứ tự nào?', ['1 – 2 – 3', '3 – 2 – 1', '2 – 1 – 3'], 1, 'Tháo ngược với lắp.') },
  ] },
  'moc-khoa': { title: 'Gia công móc chìa khóa', lessonId: 80203, note: 'Xưởng thật: đeo kính, kẹp chặt phôi, không thổi phoi bằng miệng.', missions: [
    { id: 'caliper', kind: 'caliper', name: 'Đo phôi bằng thước cặp', task: 'Đọc chiều rộng phôi trên thước cặp.', source: 'Bài 8, Hình 8.4', value: 23.4,
      ask: ask('Đo chiều sâu lỗ dùng bộ phận nào của thước cặp?', ['Mỏ đo ngoài', 'Thước đo sâu', 'Vít hãm'], 1, 'Mỏ đo ngoài đo kích thước ngoài, mỏ đo trong đo đường kính lỗ.') },
    { id: 'saw', kind: 'pick', scene: 'saw', name: 'Chọn chỗ cưa', task: 'Móc khóa dài 50 mm, đã vạch dấu. Đặt lưỡi cưa ở đâu?', source: 'Bài 8, mục Cưa và Bài 10',
      options: [['on', 'Đúng trên vạch dấu', 'Lưỡi cưa ăn mất một phần vạch: chi tiết bị hụt.'], ['near', 'Ngoài vạch 1 mm', 'Chừa lượng dư 1 mm để dũa phẳng.'], ['far', 'Ngoài vạch 15 mm', 'Thừa quá nhiều, dũa rất lâu và phí vật liệu.'], ['in', 'Trong vạch 2 mm', 'Chi tiết chỉ còn 48 mm: hỏng.']], best: 'near',
      ask: ask('Nếu vạch dấu sai thì', ['sản phẩm sai kích thước, có thể hỏng', 'chỉ xấu hơn một chút', 'không sao, dũa là được'], 0, 'Mọi bước sau đều làm theo đường vạch dấu.') },
    { id: 'file', kind: 'file', name: 'Dũa tới kích thước', task: 'Dũa còn 50 mm, sai lệch không quá 1 mm. Nhớ đo lại.', source: 'Bài 10: sai khác ±1 mm', start: 53.4, want: 50, slack: 1, strokes: [['rough', 'Dũa thô 10 nhát', 1.6], ['fine', 'Dũa tinh 5 nhát', 0.4]],
      ask: ask('Không giữ dũa thăng bằng thì bề mặt', ['bóng hơn', 'chỗ cao, chỗ thấp', 'cứng hơn'], 1, 'Hai tay phải giữ dũa luôn nằm ngang.') },
    { id: 'grip', kind: 'pick', scene: 'chisel', name: 'Cầm đục', task: 'Tay cầm cách đầu tròn của đục bao nhiêu?', source: 'Bài 8, Hình 8.9',
      options: [['tip', 'Sát đầu đục, 0 mm', 'Búa dễ đập vào tay.'], ['right', '20–30 mm', 'Tay chắc mà không bị búa đập trúng.'], ['low', '100 mm, sát lưỡi cắt', 'Đục lắc mạnh, tay gần lưỡi cắt.']], best: 'right',
      ask: ask('Người thuận tay phải cầm thế nào?', ['Tay phải cầm đục', 'Tay phải cầm búa, tay trái cầm đục', 'Hai tay cầm búa'], 1, 'Tay thuận cầm búa.') },
  ] },
  'so-cuu': { title: 'Cứu người bị điện giật', lessonId: 80303, note: 'Mô phỏng để nhớ trình tự, không thay thế lớp học sơ cứu. Gặp thật: gọi người lớn và gọi 115 ngay.', missions: [
    { id: 'free', kind: 'pick', scene: 'rescue', name: 'Tách nạn nhân khỏi dây điện', task: 'Dây điện đứt đè lên người. Chưa tìm thấy cầu dao. Làm gì?', source: 'Bài 13, Hình 13.2',
      options: [['hand', 'Nắm tay kéo ra', 'Em cũng bị điện giật.'], ['stick', 'Đi dép khô, dùng sào gỗ khô gạt dây ra', 'Gỗ khô cách điện, dây điện rời khỏi người.'], ['water', 'Dội nước vào dây điện', 'Nước dẫn điện, nguy hiểm hơn.'], ['metal', 'Dùng thanh sắt gạt dây', 'Sắt dẫn điện sang tay em.']], best: 'stick',
      ask: ask('Nếu thấy cầu dao ở ngay gần thì', ['ngắt cầu dao trước tiên', 'vẫn dùng sào', 'đi tìm băng gạc'], 0, 'Ngắt nguồn điện là cách nhanh và an toàn nhất.') },
    { id: 'aid', kind: 'steps', scene: 'aid', name: 'Sơ cứu tại chỗ', task: 'Đã nhờ người gọi 115. Nạn nhân nằm im. Làm theo trình tự trong sách.', source: 'Bài 13, Hình 13.3',
      steps: [['check', 'Kiểm tra tình trạng nạn nhân', 'Chưa biết nạn nhân còn thở không.'], ['ready', 'Đặt nằm ngửa, chuẩn bị hô hấp nhân tạo', 'Đường thở chưa thông.'], ['press', 'Xoa bóp tim ngoài lồng ngực', 'Nạn nhân không thở, tim ngừng đập.'], ['breath', 'Hà hơi thổi ngạt', 'Cơ thể cần thêm oxygen.'], ['hospital', 'Đưa tới cơ sở y tế', 'Nạn nhân cần bác sĩ kiểm tra.']],
      traps: [['drink', 'Cho uống nước', 'Người bất tỉnh uống nước sẽ bị sặc.']],
      ask: ask('Nạn nhân vẫn tỉnh và thở đều thì', ['vẫn ép tim', 'cho nằm nghỉ, theo dõi và đưa đi khám', 'cho đi học tiếp'], 1, 'Chỉ ép tim, thổi ngạt khi nạn nhân ngừng thở, tim ngừng đập.') },
    { id: 'repair', kind: 'set', scene: 'toolbox', name: 'Chuẩn bị sửa ổ cắm', task: 'Người thợ cần làm và mang gì trước khi chạm vào ổ cắm?', source: 'Bài 12, Hình 12.3 – 12.5',
      items: [['cut', 'Cắt aptomat'], ['pen', 'Bút thử điện'], ['gloves', 'Găng tay cách điện'], ['shoes', 'Giày cách điện'], ['pliers', 'Kìm có chuôi bọc cách điện'], ['wet', 'Khăn ướt lau tay', 'Tay ướt dẫn điện tốt hơn.'], ['ring', 'Nhẫn, vòng kim loại', 'Kim loại dẫn điện: phải tháo ra.'], ['bare', 'Kìm trần không chuôi bọc', 'Chuôi kim loại trần dẫn điện vào tay.']], need: ['cut', 'pen', 'gloves', 'shoes', 'pliers'], good: 'Đã cắt điện, kiểm tra và có đồ cách điện.',
      ask: ask('Cắt aptomat rồi, vì sao còn dùng bút thử điện?', ['Để chắc chắn không còn điện', 'Để bật đèn', 'Để đo công suất'], 0, 'Có thể cắt nhầm aptomat của phòng khác.') },
  ] },
  'mach-dien': { title: 'Lắp mạch điện đơn giản', lessonId: 80401, note: 'Chỉ lắp thật với pin hoặc ắc quy. Không thử với điện lưới 220 V.', missions: [
    { id: 'series', kind: 'wires', name: 'Mạch một bóng đèn', task: 'Nối ắc quy, cầu chì, công tắc, bóng đèn để công tắc bật tắt được đèn.', source: 'Bài 14, Hình 14.3', ...SERIES, sample: [['plus', 'f1'], ['f2', 's1'], ['s2', 'l1'], ['l2', 'minus']],
      ask: ask('Trong mạch này, phụ tải là', ['ắc quy', 'bóng đèn', 'cầu chì'], 1, 'Phụ tải dùng điện: đèn biến điện năng thành ánh sáng.') },
    { id: 'parallel', kind: 'wires', name: 'Thêm một quạt điện', task: 'Đèn và quạt mắc song song, cùng do một công tắc bật tắt.', source: 'Bài 14, Hình 14.3', ...PARALLEL, names: { lamp: 'đèn', fan: 'quạt' }, sample: [['plus', 'f1'], ['f2', 's1'], ['s2', 'l1'], ['l1', 'm1'], ['l2', 'm2'], ['l2', 'minus']],
      ask: ask('Mắc song song, đèn cháy thì quạt', ['cũng dừng', 'vẫn chạy', 'chạy ngược'], 1, 'Mỗi tải có đường điện riêng.') },
  ] },
  // ------------------------------------------------------------------------------------------------ Lớp 9
  'chon-aptomat': { title: 'Chọn aptomat cho đồ dùng điện', lessonId: 90204, note: 'Lab lấy điện áp 220 V và dự phòng 30%. Việc chọn thật do thợ điện quyết định theo cả dây dẫn.', missions: [
    { id: 'rice', kind: 'breaker', name: 'Nồi cơm điện 800 W', task: 'Chọn aptomat nhỏ nhất mà vẫn đủ.', source: 'Mô đun, Bài 4: chọn thiết bị cho nồi cơm điện 800 W', watts: 800,
      ask: ask('Trên aptomat ghi 30 A – 240 V nghĩa là', ['dòng điện và điện áp định mức', 'công suất và tần số', 'khối lượng và giá'], 0, 'Dòng định mức 30 A, điện áp định mức 240 V.') },
    { id: 'kettle', kind: 'breaker', name: 'Ấm siêu tốc 1500 W', task: 'Chọn aptomat nhỏ nhất mà vẫn đủ.', source: 'Mô đun, Bài 1 và 4', watts: 1500,
      ask: ask('Aptomat quá nhỏ thì', ['tự ngắt dù không có sự cố', 'đồ dùng chạy nhanh hơn', 'tiết kiệm điện'], 0, 'Dòng làm việc đã vượt dòng định mức.') },
    { id: 'heater', kind: 'breaker', name: 'Bình nóng lạnh 2500 W', task: 'Chọn aptomat nhỏ nhất mà vẫn đủ.', source: 'Mô đun, Bài 1 và 4', watts: 2500,
      ask: ask('Aptomat quá lớn thì', ['càng an toàn', 'dây nóng, cháy mà aptomat chưa ngắt', 'không đóng được'], 1, 'Aptomat phải ngắt trước khi dây dẫn quá nóng.') },
  ] },
  'du-toan': { title: 'Dự toán điện cho lớp học', lessonId: 90205, note: 'Đơn giá là ví dụ. Hai đèn chung một đường dây, hai quạt chung một đường dây: dây hai lõi chỉ cần kéo tới đồ dùng xa nhất.', missions: [
    { id: 'count', kind: 'cost', part: 'count', items: ['fan', 'lamp', 'socket', 'switch', 'breaker'], name: 'Đếm thiết bị', task: 'Nhìn sơ đồ, ghi số lượng từng thiết bị.', source: 'Mô đun, Bài 5, Hình 5.3',
      ask: ask('Bước đầu tiên khi tính chi phí là', ['hỏi giá', 'nghiên cứu sơ đồ lắp đặt', 'mua dây'], 1, 'Ba bước: nghiên cứu sơ đồ, lập bảng kê, tính chi phí.') },
    { id: 'wire', kind: 'cost', part: 'wire', items: ['wire25', 'wire15'], name: 'Tính chiều dài dây', task: 'Nguồn tới bảng điện dùng dây 2,5 mm²; từ bảng điện đi các đồ dùng dùng dây 1,5 mm².', source: 'Mô đun, Bài 5, Luyện tập trang 28',
      ask: ask('Vì sao đoạn từ nguồn dùng dây to hơn?', ['Vì nó ngắn', 'Vì dòng của mọi đồ dùng đều đi qua', 'Vì nó rẻ'], 1, 'Dòng càng lớn, tiết diện dây càng phải lớn.') },
    { id: 'total', kind: 'cost', part: 'total', items: ['fan', 'lamp', 'socket', 'switch', 'breaker', 'wire25', 'wire15'], name: 'Tính tổng chi phí', task: 'Thành tiền = số lượng × đơn giá. Cộng tất cả.', source: 'Mô đun, Bài 5, Bảng 5.1',
      ask: ask('Nên mua dây dài hơn số tính được khoảng 5–10% vì', ['dây bị co lại', 'còn phải nối ở hộp và bảng điện', 'cửa hàng bắt buộc'], 1, 'Mỗi đầu nối cần thêm một đoạn dây.') },
  ] },
  'mach-hai-den': { title: 'Mạch hai đèn sáng luân phiên', lessonId: 90206, note: 'Thực hành thật: ngắt điện trong suốt lúc lắp, giáo viên kiểm tra rồi mới đóng điện.', missions: [
    { id: 'tools', kind: 'set', scene: 'toolbox', name: 'Chuẩn bị dụng cụ', task: 'Chọn dụng cụ, vật liệu để lắp mạch.', source: 'Mô đun, Bài 6, Hình 6.1',
      items: [['strip', 'Kìm tuốt dây'], ['cutp', 'Kìm cắt dây'], ['screw', 'Tua vít'], ['tape', 'Băng dính cách điện'], ['ruler', 'Thước dây'], ['wire', 'Dây điện'], ['saw', 'Cưa gỗ', 'Mạch này không cần cưa gỗ.'], ['glue', 'Băng dính giấy', 'Băng dính giấy không cách điện.'], ['caliper', 'Dũa', 'Không có chi tiết cần dũa.']], need: ['strip', 'cutp', 'screw', 'tape', 'ruler', 'wire'], good: 'Đủ dụng cụ và vật liệu.',
      ask: ask('Mối nối dây xong phải làm gì?', ['Quấn băng dính cách điện', 'Ngâm nước', 'Để hở cho mát'], 0, 'Mối nối hở gây chạm chập, giật điện.') },
    { id: 'lamps', kind: 'wires', name: 'Nối mạch công tắc ba cực', task: 'Gạt sang 1: đèn 1 sáng. Gạt sang 2: đèn 2 sáng.', source: 'Mô đun, Bài 6: công tắc ba cực điều khiển hai đèn', ...TWO_LAMPS, sample: [['A', 'f1'], ['f2', 'com'], ['t1', 'a1'], ['t2', 'b1'], ['a2', 'b2'], ['a2', 'O']],
      ask: ask('Cách nào tốn ít dây trung tính hơn?', ['Hai dây riêng từ nguồn tới hai đèn', 'Một dây từ nguồn tới đèn 1, nối tiếp sang đèn 2', 'Không cần dây trung tính'], 1, 'Cách nối ở Hình 6.11: bớt một mối rẽ nhánh và một đoạn dây.') },
  ] },
}

// ---------------------------------------------------------------------------------------------------- Rules
/** The buttons of a steps mission: steps and traps in alphabetical order, turned round when that order is the answer. */
export function stepChoices(mission) {
  const sorted = [...mission.steps, ...(mission.traps || [])].map(([id, text]) => [id, text]).sort((a, b) => a[1].localeCompare(b[1], 'vi'))
  const places = mission.steps.map(([id]) => sorted.findIndex(([key]) => key === id))
  return places.every((place, index) => !index || place > places[index - 1]) ? sorted.reverse() : sorted
}
/** What pressing a step does when `done` steps are finished. */
export function judgeStep(mission, done, id) {
  const now = mission.steps[done.length]
  if (now[0] === id) return { good: true }
  const trap = mission.traps?.find(([key]) => key === id)
  return { good: false, text: trap ? trap[2] : `Chưa tới việc này. ${now[2]}` }
}

export function checkSet(mission, chosen) {
  const wrong = mission.items.filter(([id]) => chosen.includes(id) && !mission.need.includes(id)).map(([, name, why]) => `${name}: ${why}`)
  const missing = mission.need.filter((id) => !chosen.includes(id)).length
  return missing ? [...wrong, `Còn thiếu ${missing} thứ.`] : wrong
}

const HINTS = { wash: 'Xem lại kí hiệu thứ nhất (giặt).', drying: 'Xem lại kí hiệu hình vuông (sấy).', iron: 'Đếm lại số chấm trên hình bàn là.' }
export const checkLabel = (mission, picks) => Object.keys(HINTS).filter((key) => picks[key] !== mission.want[key]).map((key) => HINTS[key])

const planItem = (key, id) => FISH_PLAN[key].options.find((option) => option[0] === id)
export const planCost = (picks) => Object.entries(picks).reduce((sum, [key, id]) => sum + planItem(key, id)[2], 0)
export function checkPlan(mission, picks) {
  const problems = []
  if (Object.keys(FISH_PLAN).some((key) => !picks[key])) return ['Chọn đủ năm mục trước.']
  if (mission.fish && picks.fish !== mission.fish) problems.push('Việt thích nuôi cá vàng.')
  const litres = planItem('tank', picks.tank)[3]
  if (litres < planItem('fish', picks.fish)[3]) problems.push('Bể quá nhỏ cho số cá này.')
  if (picks.filter === 'none') problems.push('Không lọc, không sục khí: nước bẩn nhanh, cá thiếu oxygen.')
  else if (planItem('filter', picks.filter)[3] < litres) problems.push('Bộ lọc yếu hơn dung tích bể.')
  if (picks.food === 'no') problems.push('Chưa tính tiền thức ăn.')
  if (picks.care === 'no') problems.push('Chưa tính tiền phòng bệnh, điện, nước.')
  const over = planCost(picks) - mission.budget
  if (over > 0) problems.push(`Vượt ngân sách ${vn(over)} nghìn đồng.`)
  return problems
}

export const checkField = (field, choice) => choice === field[3]

/** Reads "23,4" and "23.4". */
export const readNumber = (text) => (/^\s*\d+([.,]\d+)?\s*$/.test(text) ? Number(text.replace(',', '.')) : null)
/** The whole millimetres at the zero of the sliding scale, and the line of it that meets a line of the main scale. */
export const caliperLines = (value) => ({ whole: Math.floor(value + 1e-9), tenth: Math.round((value - Math.floor(value + 1e-9)) * 10) })
export function checkCaliper(mission, text) {
  const read = readNumber(text)
  if (read === null) return 'Nhập số, ví dụ 12,3.'
  if (Math.abs(read - mission.value) < 0.05) return ''
  const { whole } = caliperLines(mission.value)
  return Math.floor(read) === whole ? 'Phần nguyên đúng. Tìm vạch du xích thẳng hàng với một vạch thước chính.' : 'Phần nguyên là vạch thước chính nằm ngay bên trái vạch 0 của du xích.'
}

export function checkFile(mission, size) {
  if (size > mission.want + mission.slack + 1e-9) return 'Còn dài quá. Dũa tiếp.'
  if (size < mission.want - mission.slack - 1e-9) return 'Dũa quá tay, chi tiết bị hụt. Lấy phôi mới.'
  return ''
}

export const breakerNeed = (watts) => (watts / 220) * 1.3
export function checkBreaker(mission, amps) {
  const need = breakerNeed(mission.watts)
  if (amps < need) return `Nhỏ quá: cần ít nhất ${vn(need)} A nên aptomat dễ tự ngắt.`
  if (amps !== BREAKERS.find((size) => size >= need)) return 'Lớn quá: còn cỡ nhỏ hơn mà vẫn đủ.'
  return ''
}

export function checkCost(mission, values) {
  if (mission.part === 'total') {
    const read = Number(String(values.total ?? '').replace(/[^\d]/g, ''))
    return read === COST_TOTAL ? [] : ['Tổng chưa đúng. Nhân từng dòng rồi cộng lại.']
  }
  return mission.items.filter((id) => readNumber(String(values[id] ?? '')) !== COST_ITEMS.find((item) => item.id === id).count)
    .map((id) => `Xem lại: ${COST_ITEMS.find((item) => item.id === id).name}.`)
}

/** Joins terminals that are connected, and answers whether two of them are. */
function joined(pairs) {
  const parent = {}
  const root = (id) => { while (parent[id] !== undefined) id = parent[id]; return id }
  pairs.forEach(([a, b]) => { const [x, y] = [root(a), root(b)]; if (x !== y) parent[x] = y })
  return (a, b) => root(a) === root(b)
}
/** What a circuit does in one position of its switch: short circuit, and the loads that get the full voltage. */
export function runCircuit(mission, wires, position, { blown = false } = {}) {
  const closed = mission.positions.find(([id]) => id === position)[2]
  const same = joined([...wires, ...closed, ...(blown ? [] : [mission.fuse])])
  const [hot, back] = mission.poles
  return {
    short: same(hot, back),
    lit: mission.lamps.filter(([, a, b]) => (same(a, hot) && same(b, back)) || (same(a, back) && same(b, hot))).map(([id]) => id),
  }
}
export function checkWires(mission, wires) {
  const names = mission.names || { lamp: 'đèn' }
  const problems = []
  mission.positions.forEach(([id, label]) => {
    const { short, lit } = runCircuit(mission, wires, id)
    if (short) { problems.push(`${label}: chập mạch! Hai cực nguồn nối thẳng với nhau.`); return }
    const missing = mission.lit[id].filter((lamp) => !lit.includes(lamp))
    const extra = lit.filter((lamp) => !mission.lit[id].includes(lamp))
    if (missing.length) problems.push(`${label}: ${missing.map((lamp) => names[lamp]).join(', ')} chưa có điện.`)
    if (extra.length) problems.push(`${label}: ${extra.map((lamp) => names[lamp]).join(', ')} không được có điện.`)
  })
  if (problems.length) return problems
  // The fuse must protect the whole circuit, and sit on the live side before the switch
  if (mission.positions.some(([id]) => runCircuit(mission, wires, id, { blown: true }).lit.length)) return ['Mạch chạy nhưng cầu chì chưa bảo vệ: dòng điện đi vòng qua nó.']
  if (!joined(wires)(mission.poles[0], mission.fuse[0]) && !joined(wires)(mission.poles[0], mission.fuse[1])) return ['Cầu chì phải nối ngay sau dây pha (cực +), trước công tắc.']
  return []
}

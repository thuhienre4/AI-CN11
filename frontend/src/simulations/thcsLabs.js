// The rules of the hands-on labs of grades 6 to 9. Each lab is a list of missions; the page components only draw.

/** 80 points for the work, 15 less for each wrong try (never under 35), and 20 for the question after it. */
export const missionPoints = (misses, right = true) => Math.max(35, 80 - 15 * misses) + (right ? 20 : 0)
const vn = (value, digits = 1) => value.toLocaleString('vi-VN', { maximumFractionDigits: digits })

// ---------------------------------------------------------------- Lớp 6, Bài 4 và 6: a balanced meal within a budget
export const GROUPS = { starch: 'Tinh bột', protein: 'Chất đạm', fat: 'Chất béo', veg: 'Vitamin, khoáng' }
// price in thousands of đồng for one person
export const DISHES = [
  { id: 'rice', name: 'Cơm trắng', groups: ['starch'], price: 4, colour: '#f8fafc', soft: true },
  { id: 'porridge', name: 'Cháo thịt băm', groups: ['starch', 'protein'], price: 14, colour: '#fde68a', soft: true },
  { id: 'fish', name: 'Cá kho', groups: ['protein', 'fat'], price: 18, colour: '#b45309', soft: true },
  { id: 'friedChicken', name: 'Gà rán', groups: ['protein', 'fat'], price: 25, colour: '#d97706', fried: true },
  { id: 'friedEgg', name: 'Trứng rán', groups: ['protein', 'fat'], price: 8, colour: '#facc15', fried: true, soft: true },
  { id: 'tofu', name: 'Đậu phụ sốt cà chua', groups: ['protein', 'fat'], price: 9, colour: '#f87171', soft: true },
  { id: 'ribs', name: 'Sườn nướng', groups: ['protein', 'fat'], price: 28, colour: '#7c2d12' },
  { id: 'spinach', name: 'Rau muống luộc', groups: ['veg'], price: 5, colour: '#16a34a' },
  { id: 'pumpkin', name: 'Canh bí đỏ', groups: ['veg'], price: 7, colour: '#fb923c', soft: true },
  { id: 'orange', name: 'Cam', groups: ['veg'], price: 6, colour: '#f97316', soft: true },
  { id: 'soda', name: 'Nước ngọt', groups: [], price: 10, colour: '#ef4444', sweet: true, soft: true },
  { id: 'water', name: 'Nước lọc', groups: [], price: 0, colour: '#bae6fd', soft: true },
]
export const MEAL_MISSIONS = [
  { id: 'lunch', name: 'Bữa trưa của em', task: 'Đủ bốn nhóm chất, không quá một món rán, không nước ngọt.', budget: 45,
    ask: { text: 'Nhóm nào giúp cơ thể tăng sức đề kháng?', options: ['Tinh bột', 'Vitamin, chất khoáng', 'Chất béo'], answer: 1, why: 'Rau, quả giàu vitamin và chất khoáng.' } },
  { id: 'grandma', name: 'Bữa tối của bà răng yếu', task: 'Đủ bốn nhóm chất, món nào cũng mềm.', budget: 45, soft: true,
    ask: { text: 'Trước khi lên thực đơn, việc cần làm đầu tiên là gì?', options: ['Đi chợ', 'Tìm hiểu người ăn cần gì', 'Bày bàn'], answer: 1, why: 'Tuổi, sức khỏe, dị ứng quyết định món phù hợp.' } },
  { id: 'saving', name: 'Bữa ăn tiết kiệm', task: 'Vẫn đủ bốn nhóm chất, nhưng chỉ có 20 nghìn đồng.', budget: 20,
    ask: { text: 'Món nào rẻ mà vẫn giàu chất đạm?', options: ['Đậu phụ, trứng', 'Rau muống', 'Nước ngọt'], answer: 0, why: 'Đậu phụ và trứng cho nhiều đạm với giá thấp.' } },
]
export const mealPrice = (ids) => DISHES.filter((dish) => ids.includes(dish.id)).reduce((sum, dish) => sum + dish.price, 0)
export function checkMeal(mission, ids) {
  const dishes = DISHES.filter((dish) => ids.includes(dish.id))
  const missing = Object.keys(GROUPS).filter((group) => !dishes.some((dish) => dish.groups.includes(group)))
  const problems = []
  if (missing.length) problems.push(`Còn thiếu: ${missing.map((group) => GROUPS[group].toLowerCase()).join(', ')}.`)
  if (mealPrice(ids) > mission.budget) problems.push(`Vượt ${mealPrice(ids) - mission.budget} nghìn đồng.`)
  if (dishes.filter((dish) => dish.fried).length > 1) problems.push('Hai món rán: thừa chất béo.')
  if (dishes.some((dish) => dish.sweet)) problems.push('Nước ngọt làm thừa đường.')
  if (mission.soft && dishes.some((dish) => !dish.soft)) problems.push(`Món cứng, dai: ${dishes.filter((dish) => !dish.soft).map((dish) => dish.name.toLowerCase()).join(', ')}.`)
  return problems
}

// ---------------------------------------------------------------- Lớp 6, Bài 10, 11 và 14: the electricity bill of a home
export const PRICE_PER_KWH = 2 // thousand đồng, rounded for learning
export const HOME_DEVICES = [
  { id: 'lamp', name: '5 bóng đèn sợi đốt', watts: 300, hours: 5, choices: [['5 bóng sợi đốt, 5 giờ', 300, 5], ['Đổi sang 5 bóng LED, 5 giờ', 45, 5]] },
  { id: 'air', name: 'Điều hòa', watts: 800, hours: 8, choices: [['8 giờ mỗi ngày', 800, 8], ['5 giờ mỗi ngày', 800, 5], ['5 giờ, đặt 26 °C và bật thêm quạt', 640, 5]] },
  { id: 'heater', name: 'Bình nóng lạnh', watts: 2500, hours: 1, choices: [['Bật 1 giờ', 2500, 1], ['Bật 30 phút rồi tắt', 2500, 0.5]] },
  { id: 'tv', name: 'Tivi', watts: 100, hours: 6, choices: [['Mở 6 giờ', 100, 6], ['Chỉ mở khi xem, 2 giờ', 100, 2]] },
  { id: 'fridge', name: 'Tủ lạnh', watts: 60, hours: 24, choices: [['Chạy cả ngày', 60, 24]], fixed: 'Phải chạy cả ngày để giữ thực phẩm.' },
]
export const monthlyKwh = (device, choice = 0) => {
  const [, watts, hours] = device.choices[choice]
  return (watts * hours * 30) / 1000
}
export const homeKwh = (picks) => HOME_DEVICES.reduce((sum, device) => sum + monthlyKwh(device, picks[device.id] || 0), 0)
export const changesOf = (picks) => Object.values(picks).filter(Boolean).length
export const ENERGY_MISSIONS = [
  { id: 'two', name: 'Chỉ được đổi 2 thứ', task: 'Đưa điện cả tháng xuống dưới 300 kWh. Tìm đồ tốn điện nhất trước.', target: 300, changes: 2,
    ask: { text: 'Điện năng tiêu thụ tính bằng cách nào?', options: ['Công suất × thời gian', 'Công suất : thời gian', 'Điện áp × số người'], answer: 0, why: 'Ví dụ 800 W × 5 giờ = 4000 Wh = 4 kWh.' } },
  { id: 'saver', name: 'Nhà tiết kiệm điện', task: 'Đưa điện cả tháng xuống dưới 220 kWh.', target: 220, changes: 4,
    ask: { text: 'Đổi 5 bóng sợi đốt 60 W sang LED 9 W giảm được bao nhiêu công suất?', options: ['51 W', '255 W', '300 W'], answer: 1, why: '5 × (60 − 9) = 255 W.' } },
]
export function checkHome(mission, picks) {
  const kwh = homeKwh(picks)
  const problems = []
  if (changesOf(picks) > mission.changes) problems.push(`Em đổi ${changesOf(picks)} thứ, chỉ được đổi ${mission.changes}.`)
  if (kwh > mission.target) problems.push(`Còn ${vn(kwh)} kWh, cần dưới ${mission.target}. Xem cột nào cao nhất.`)
  return problems
}
export const SOCKET_LIMIT = 2200
export const SOCKET_DEVICES = [['cooker', 'Nồi cơm điện', 700], ['kettle', 'Ấm siêu tốc', 1500], ['microwave', 'Lò vi sóng', 1200], ['iron', 'Bàn là', 1000], ['fan', 'Quạt', 50], ['tv', 'Tivi', 100]]
export const SOCKET_MISSION = { id: 'socket', name: 'Một ổ nối dài 2200 W', task: 'Cắm nồi cơm điện, lò vi sóng và ít nhất hai đồ khác mà không quá tải.',
  ask: { text: 'Ổ cắm bị quá tải thì có thể xảy ra chuyện gì?', options: ['Đồ dùng chạy nhanh hơn', 'Dây nóng, chảy vỏ, cháy', 'Tiền điện giảm'], answer: 1, why: 'Dòng điện quá lớn làm dây và ổ cắm nóng lên.' } }
export const socketLoad = (ids) => SOCKET_DEVICES.filter(([id]) => ids.includes(id)).reduce((sum, [, , watts]) => sum + watts, 0)
export function checkSocket(ids) {
  const problems = []
  if (!ids.includes('cooker') || !ids.includes('microwave')) problems.push('Phải có nồi cơm điện và lò vi sóng.')
  if (ids.length < 4) problems.push('Cần cắm ít nhất bốn đồ.')
  if (socketLoad(ids) > SOCKET_LIMIT) problems.push(`Quá tải: ${socketLoad(ids)} W, ổ chỉ chịu ${SOCKET_LIMIT} W.`)
  return problems
}

// ---------------------------------------------------------------- Lớp 7: look at the plants or animals, then act
// `look` drives the picture and is described for screen readers by `seen`; the student has to read the sign.
export const CARE_LABS = {
  garden: { path: 'vuon-rau', title: 'Vườn rau an toàn', lessonId: 70103, picture: 'garden', unit: 'Ngày',
    actions: [['water', 'Tưới nước'], ['drain', 'Khơi rãnh thoát nước'], ['pick', 'Bắt sâu bằng tay'], ['feed', 'Bón phân hữu cơ'], ['thin', 'Tỉa bớt cây'], ['spray', 'Phun thuốc hóa học'], ['harvest', 'Thu hoạch']],
    days: [
      { at: 5, look: { height: 14, dry: true }, seen: 'Cây con lá rủ xuống, mặt đất nứt và nhạt màu.', act: 'water', why: 'Đất khô, cây héo: tưới lúc sáng sớm hoặc chiều mát.' },
      { at: 10, look: { height: 24, crowded: true }, seen: 'Cây mọc chen sát nhau, thân gầy.', act: 'thin', why: 'Tỉa cây yếu để cây còn lại đủ ánh sáng và dinh dưỡng.' },
      { at: 15, look: { height: 34, pale: true }, seen: 'Đất ẩm, lá vàng nhạt, cây chậm lớn.', act: 'feed', why: 'Đất đủ ẩm mà lá nhạt màu: cây thiếu dinh dưỡng, cần bón thúc.' },
      { at: 20, look: { height: 44, bugs: true }, seen: 'Lá có vài lỗ thủng và ba con sâu xanh.', act: 'pick', why: 'Ít sâu, vườn nhỏ: bắt bằng tay là đủ, rau vẫn an toàn.', near: { spray: 'Chỉ có vài con sâu và rau sắp ăn. Thuốc hóa học là lựa chọn cuối cùng.' } },
      { at: 24, look: { height: 50, flood: true }, seen: 'Sau mưa lớn, nước ngập quanh gốc cây.', act: 'drain', why: 'Ngập lâu rễ thiếu oxygen và thối.' },
      { at: 30, look: { height: 58 }, seen: 'Cây cao, lá xanh, không sâu, đất ẩm vừa.', act: 'harvest', why: 'Rau đủ tuổi, thu hoạch lúc trời mát.' },
    ],
    ask: { text: 'Thuốc có thời gian cách li 7 ngày, phun ngày 20. Sớm nhất ngày nào được hái?', options: ['Ngày 21', 'Ngày 24', 'Ngày 27'], answer: 2, why: '20 + 7 = 27.' } },
  chicks: { path: 'um-ga', title: 'Úm gà con', lessonId: 70304, picture: 'chicks', unit: 'Ngày',
    actions: [['lower', 'Hạ đèn thấp xuống'], ['raise', 'Nâng đèn cao lên'], ['block', 'Che kín phía gió lùa'], ['clean', 'Thay trấu, rửa máng nước'], ['isolate', 'Tách con ốm, báo thú y'], ['keep', 'Giữ nguyên, cho ăn uống']],
    days: [
      { at: 1, look: { flock: 'huddle' }, seen: 'Gà con chen chúc sát dưới bóng đèn.', act: 'lower', why: 'Gà tụ sát đèn là đang lạnh: hạ đèn để ấm hơn.' },
      { at: 3, look: { flock: 'away' }, seen: 'Gà con tản ra xa đèn, há mỏ thở.', act: 'raise', why: 'Gà tránh đèn là đang nóng: nâng đèn lên.' },
      { at: 5, look: { flock: 'side' }, seen: 'Cả đàn dồn về bên trái, phía bên phải quây có khe hở.', act: 'block', why: 'Gà dồn về một phía để tránh gió lùa.' },
      { at: 8, look: { flock: 'even' }, seen: 'Gà nằm rải đều khắp quây, ăn uống bình thường.', act: 'keep', why: 'Phân bố đều là nhiệt độ vừa phải.' },
      { at: 12, look: { flock: 'even', dirty: true }, seen: 'Gà phân bố đều nhưng nền trấu ướt, máng nước đục bẩn.', act: 'clean', why: 'Ở sạch, ăn sạch, uống sạch để phòng bệnh.' },
      { at: 16, look: { flock: 'even', sick: true }, seen: 'Một con đứng riêng, xù lông, cụp đầu.', act: 'isolate', why: 'Cách li ngay để bệnh không lây ra cả đàn.' },
    ],
    ask: { text: 'Tuần đầu, nhiệt độ úm gà con khoảng bao nhiêu?', options: ['20–22 °C', '32–35 °C', '45–50 °C'], answer: 1, why: 'Sau tuần đầu giảm dần theo tuổi.' } },
  pond: { path: 'ao-ca', title: 'Chăm ao cá', lessonId: 70402, picture: 'pond', unit: 'Tuần',
    actions: [['air', 'Bật quạt nước, thêm nước mới'], ['less', 'Giảm lượng thức ăn'], ['change', 'Ngừng cho ăn, thay nước'], ['keep', 'Giữ nguyên, tiếp tục theo dõi'], ['net', 'Vớt cá bệnh ra, xử lí nước'], ['more', 'Cho ăn gấp đôi']],
    days: [
      { at: 1, look: { water: 'green' }, seen: 'Nước xanh nõn chuối, cá bơi ở giữa ao.', act: 'keep', why: 'Nước xanh nõn chuối có nhiều tảo tốt cho cá.' },
      { at: 4, look: { water: 'green', food: true }, seen: 'Nước xanh, thức ăn thừa nổi nhiều trên mặt.', act: 'less', why: 'Thức ăn thừa làm bẩn nước và tốn tiền.' },
      { at: 7, look: { water: 'green', gasping: true }, seen: 'Sáng sớm, cả đàn nổi đầu lên mặt nước đớp khí.', act: 'air', why: 'Cá nổi đầu là nước thiếu oxygen.' },
      { at: 10, look: { water: 'black' }, seen: 'Nước đen, có bọt khí nổi lên từ đáy.', act: 'change', why: 'Nước đen là ô nhiễm: ngừng cho ăn, thay nước.' },
      { at: 13, look: { water: 'green', sick: true }, seen: 'Vài con bơi nghiêng gần mặt nước, thân có đốm đỏ.', act: 'net', why: 'Tách cá bệnh để không lây ra cả ao.' },
    ],
    ask: { text: 'Ao có 100 kg cá, cho ăn 3% khối lượng. Mỗi ngày cần bao nhiêu thức ăn?', options: ['0,3 kg', '3 kg', '30 kg'], answer: 1, why: '100 × 3% = 3 kg.' } },
}
export const judgeCare = (day, action) => (action === day.act
  ? { good: true, text: day.why }
  : { good: false, text: day.near?.[action] || 'Chưa hợp với dấu hiệu này. Nhìn lại hình.' })

// ---------------------------------------------------------------- Lớp 8, Bài 7: choose wheels for the speed wanted
export const DRIVE_MISSIONS = [
  { id: 'bike', name: 'Líp xe đạp', kind: 'chain', unit: 'răng', input: 60, task: 'Đĩa có 48 răng. Chọn líp để đạp 60 vòng/phút thì bánh sau quay 180 vòng/phút.', first: [48], second: [12, 16, 18, 24], want: 180,
    ask: { text: 'Leo dốc nên chọn líp nhiều răng hơn. Khi đó bánh sau', options: ['quay chậm hơn, đạp nhẹ hơn', 'quay nhanh hơn, đạp nhẹ hơn', 'quay nhanh hơn, đạp nặng hơn'], answer: 0, why: 'Tỉ số truyền giảm: chậm hơn nhưng lực lớn hơn.' } },
  { id: 'pump', name: 'Máy bơm chạy bằng dây đai', kind: 'belt', unit: 'mm', input: 1200, task: 'Động cơ quay 1200 vòng/phút, máy bơm cần 400 vòng/phút. Chọn hai bánh đai.', first: [80, 100, 120], second: [120, 240, 400], want: 400,
    ask: { text: 'Dây đai có nhược điểm gì so với xích và bánh răng?', options: ['Chạy ồn hơn', 'Có thể bị trượt', 'Chỉ dùng cho trục gần nhau'], answer: 1, why: 'Đai truyền bằng ma sát nên khi tải nặng có thể trượt.' } },
  { id: 'toy', name: 'Đồ chơi bánh răng', kind: 'gear', unit: 'răng', input: 100, task: 'Bánh ra phải quay 200 vòng/phút và CÙNG chiều với bánh vào.', first: [20, 40], second: [20, 40], want: 200, idler: true, same: true,
    ask: { text: 'Bánh răng lắp thêm ở giữa làm thay đổi điều gì?', options: ['Tỉ số truyền', 'Chiều quay của bánh ra', 'Cả hai'], answer: 1, why: 'Bánh trung gian chỉ đổi chiều quay, không đổi tỉ số truyền.' } },
]
export const outputSpeed = (mission, first, second) => (mission.input * first) / second
/** Belts and chains keep the direction; two meshed gears reverse it and a third one turns it back. */
export const sameDirection = (mission, idler) => mission.kind !== 'gear' || idler
export function checkDrive(mission, first, second, idler) {
  const speed = outputSpeed(mission, first, second)
  const problems = []
  if (Math.round(speed) !== mission.want) problems.push(`Bánh ra quay ${vn(speed, 0)} vòng/phút, ${speed > mission.want ? 'nhanh quá: cần bánh dẫn nhỏ hơn hoặc bánh bị dẫn lớn hơn' : 'chậm quá: cần bánh dẫn lớn hơn hoặc bánh bị dẫn nhỏ hơn'}.`)
  if (mission.same && !sameDirection(mission, idler)) problems.push('Bánh ra đang quay ngược chiều bánh vào.')
  return problems
}

// ---------------------------------------------------------------- Lớp 8, Bài 16 và 20: soil sensor, relay and pump
export const WATER_MISSIONS = [
  { id: 'vegetable', name: 'Chậu rau cải', task: 'Giữ độ ẩm đất trong khoảng 50–80% suốt hai ngày.', low: 50, high: 80, start: 65,
    ask: { text: 'Trong mạch này, bộ phận nào nhận biết đất khô?', options: ['Máy bơm', 'Cảm biến độ ẩm đất', 'Rơ le'], answer: 1, why: 'Cảm biến đo, mạch xử lí so ngưỡng, rơ le đóng điện cho bơm.' } },
  { id: 'cactus', name: 'Chậu xương rồng', task: 'Xương rồng ưa khô: giữ độ ẩm trong khoảng 15–45%.', low: 15, high: 45, start: 40,
    ask: { text: 'Đổi từ rau sang xương rồng, chỉ cần chỉnh gì?', options: ['Thay máy bơm', 'Ngưỡng của mô đun cảm biến', 'Thay nguồn điện'], answer: 1, why: 'Xoay biến trở để đổi ngưỡng, mạch giữ nguyên.' } },
]
/** One value an hour. The relay joins COM-NO when the soil is drier than the threshold and lets go 10 points above it. */
export function runWatering({ contact, threshold, start }, hours = 48) {
  let moisture = start
  let relay = false
  return Array.from({ length: hours + 1 }, (_, hour) => {
    if (hour) moisture = Math.max(0, Math.min(100, moisture + (pumpOn(contact, relay) ? 8 : -2)))
    if (moisture < threshold) relay = true
    else if (moisture >= threshold + 10) relay = false
    return { hour, moisture, pump: pumpOn(contact, relay) }
  })
}
const pumpOn = (contact, relay) => (contact === 'NO' ? relay : !relay)
export function checkWatering(mission, contact, threshold) {
  const run = runWatering({ contact, threshold, start: mission.start })
  const low = Math.min(...run.map((row) => row.moisture))
  const high = Math.max(...run.map((row) => row.moisture))
  const problems = []
  if (contact === 'NC') problems.push('Bơm chạy khi đất ướt và nghỉ khi đất khô: nối nhầm tiếp điểm.')
  if (low < mission.low) problems.push(`Có lúc đất chỉ còn ${low}%: quá khô.`)
  if (high > mission.high) problems.push(`Có lúc đất tới ${high}%: quá ướt.`)
  return problems
}

// ---------------------------------------------------------------- Lớp 9, mô đun Bài 2: measuring with a multimeter
export const METER_RANGES = [
  { id: 'acv250', kind: 'ACV', label: 'ACV 250', max: 250 }, { id: 'acv50', kind: 'ACV', label: 'ACV 50', max: 50 },
  { id: 'dcv50', kind: 'DCV', label: 'DCV 50', max: 50 }, { id: 'dcv10', kind: 'DCV', label: 'DCV 10', max: 10 }, { id: 'ohm', kind: 'OHM', label: 'Ω × 1', max: 0 },
]
export const METER_MISSIONS = [
  { id: 'socket', name: 'Đo điện áp ổ cắm', kind: 'ACV', value: 220, best: 'acv250', live: true, task: 'Kiểm tra ổ cắm trong nhà có đủ điện không.', reads: '220 V',
    ask: { text: 'Đồng hồ đo điện áp phải mắc thế nào với tải?', options: ['Song song', 'Nối tiếp', 'Không cần nối'], answer: 0, why: 'Hai que chạm vào hai điểm cần đo, song song với tải.' } },
  { id: 'battery', name: 'Đo pin 9 V', kind: 'DCV', value: 9, best: 'dcv10', live: true, task: 'Pin dùng cho chuông cửa còn tốt không?', reads: '9 V',
    ask: { text: 'Chưa biết điện áp lớn hay nhỏ thì chọn thang nào trước?', options: ['Thang nhỏ nhất', 'Thang lớn nhất', 'Thang Ω'], answer: 1, why: 'Bắt đầu từ thang lớn nhất rồi giảm dần để không hỏng đồng hồ.' } },
  { id: 'fuse', name: 'Kiểm tra cầu chì', kind: 'OHM', best: 'ohm', live: false, power: true, task: 'Cầu chì còn thông mạch hay đã đứt?', reads: 'gần 0 Ω: cầu chì còn tốt',
    ask: { text: 'Đo cầu chì mà kim không nhúc nhích (điện trở vô cùng lớn) nghĩa là', options: ['cầu chì còn tốt', 'cầu chì đã đứt', 'pin quá mạnh'], answer: 1, why: 'Dây chảy đứt nên mạch hở.' } },
]
/** What happens when the probes touch: `powered` matters only where the mission has a switch to turn off. */
export function readMeter(mission, rangeId, powered) {
  const range = METER_RANGES.find((item) => item.id === rangeId)
  if (mission.power && powered) return { good: false, shock: true, text: 'Mạch còn điện. Phải ngắt aptomat trước khi đo điện trở.' }
  if (range.kind === 'OHM' && mission.live) return { good: false, burnt: true, text: 'Đo Ω khi có điện: hỏng đồng hồ. Chọn thang đo điện áp.' }
  if (range.kind !== mission.kind) return { good: false, text: mission.kind === 'OHM' ? 'Kiểm tra thông mạch dùng thang Ω.' : `Sai loại dòng điện: ${mission.kind === 'ACV' ? 'ổ cắm là điện xoay chiều (ACV)' : 'pin là điện một chiều (DCV)'}.` }
  if (range.max && mission.value > range.max) return { good: false, burnt: true, needle: 1, text: `Giá trị vượt thang ${range.max} V, kim đập hết thang. Chọn thang lớn hơn.` }
  if (range.id !== mission.best) return { good: false, needle: mission.value / range.max, text: 'Đọc được nhưng kim lệch rất ít, khó chính xác. Chọn thang nhỏ hơn mà vẫn lớn hơn giá trị cần đo.' }
  return { good: true, needle: mission.kind === 'OHM' ? 1 : mission.value / range.max, text: `Kết quả: ${mission.reads}.` }
}
export const CLAMP_MISSION = { id: 'clamp', name: 'Đo dòng điện bằng ampe kìm', task: 'Bếp điện 1100 W đang chạy ở 220 V. Kẹp ampe kìm vào đâu?', options: [['live', 'Một dây pha'], ['both', 'Cả hai dây'], ['none', 'Để cạnh dây']],
  ask: { text: 'Ampe kìm chỉ 5 A ở 220 V. Công suất của bếp là', options: ['44 W', '225 W', '1100 W'], answer: 2, why: 'P = U × I = 220 × 5 = 1100 W.' } }
export const readClamp = (where) => ({
  live: { good: true, amps: 5, text: 'Kết quả: 5 A. Đúng với 1100 : 220 = 5.' },
  both: { good: false, amps: 0, text: 'Chỉ 0 A: hai dòng điện ngược chiều nên triệt tiêu nhau.' },
  none: { good: false, amps: 0, text: 'Chỉ 0 A: dây phải nằm trong vòng kìm.' },
}[where])

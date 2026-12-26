// Numbered grade 10 tests: one set per chapter and one for the whole year, four tests each.
// Every test keeps the structure of chapterExams.js: 12 multiple choice (3 points), 4 true/false (4 points),
// 2 essays (3 points), Biết 4 – Hiểu 3 – Vận dụng 3. Content follows the teacher's slides (Kết nối tri thức).
// Drafted with AI assistance; a teacher should review a test before it is used for marks.
import { BLUEPRINTS, CHAPTER_EXAM, sampleExam } from './chapterExams'
import { allThptQuestions, arrangeOptions } from './thptQuestionBank'

export const TESTS_PER_SCOPE = 4

export const GRADE10_SCOPES = [
  { id: 'I', label: 'Chương I', title: 'Đại cương về công nghệ', lessons: 'Bài 1 – 7' },
  { id: 'II', label: 'Chương II', title: 'Vẽ kĩ thuật', lessons: 'Bài 8 – 16' },
  { id: 'III', label: 'Chương III', title: 'Thiết kế kĩ thuật', lessons: 'Bài 17 – 22' },
  { id: 'year', label: 'Cả năm', title: 'Cả năm', lessons: 'Bài 1 – 22' },
]

// A chapter test: 10 Biết + 2 Hiểu, then true/false items whose statements add 6 Biết and 10 Hiểu.
const CHAPTER_TEST = { mcB: 10, mcH: 2, tf: ['BBHH', 'BHHH', 'BBHH', 'BHHH'], essays: 2 }

// [stem, [[statement, truth, level] × 4]]; the levels of a–d are BBHH or BHHH
export const grade10ExtraClusters = {
  I: [
    ['Hệ thống báo cháy của một chung cư gồm đầu báo khói, đầu báo nhiệt, nút ấn, tủ trung tâm, chuông và đèn chớp.', [
      ['Đầu báo khói và nút ấn báo cháy là đầu vào của hệ thống.', true, 'B'],
      ['Chuông và đèn chớp là bộ phận xử lí của hệ thống.', false, 'B'],
      ['Hệ thống vẫn báo cháy khi chỉ một trong các đầu vào có tín hiệu.', true, 'H'],
      ['Nếu tủ trung tâm hỏng, chuông vẫn kêu đúng lúc nhờ các đầu báo.', false, 'H']]],
    ['Một xưởng cơ khí làm cổng sắt: đúc hoa văn, cắt thanh thép, rồi nối các thanh thành khung.', [
      ['Công nghệ đúc nấu kim loại thành trạng thái lỏng rồi rót vào khuôn.', true, 'B'],
      ['Công nghệ hàn tạo ra mối ghép có thể tháo rời dễ dàng.', false, 'B'],
      ['Hoa văn cong phức tạp, làm nhiều chiếc giống nhau thì phù hợp với phương pháp đúc.', true, 'H'],
      ['Khung cổng được nối bằng công nghệ luyện kim.', false, 'H']]],
    ['Lịch sử đã trải qua bốn cuộc cách mạng công nghiệp.', [
      ['Lần thứ nhất gắn với động cơ hơi nước và cơ giới hóa.', true, 'B'],
      ['Lần thứ ba có đặc trưng là năng lượng điện và sản xuất hàng loạt.', false, 'B'],
      ['Lần thứ tư kế thừa công nghệ thông tin, tự động hóa của lần thứ ba.', true, 'H'],
      ['Mỗi cuộc cách mạng công nghiệp chỉ thay đổi máy móc, không ảnh hưởng đến việc làm.', false, 'H']]],
    ['Một nông trại trồng rau thủy canh, dùng cảm biến đo dinh dưỡng và gửi dữ liệu qua Internet để bơm tự bật khi thiếu dinh dưỡng.', [
      ['Kết nối, thu thập và trao đổi dữ liệu giữa các thiết bị qua Internet là đặc điểm của IoT.', true, 'B'],
      ['Tín hiệu từ cảm biến gửi về bộ điều khiển là tín hiệu phản hồi.', true, 'H'],
      ['Đây là hệ thống kĩ thuật mạch hở.', false, 'H'],
      ['So với địa canh, cách trồng này đòi hỏi yêu cầu kĩ thuật cao hơn.', true, 'H']]],
    ['Một cửa hàng nhận hai đơn: 1 móc khóa nhựa theo mẫu riêng và 10 000 móc khóa nhựa giống nhau.', [
      ['Hiệu quả và kinh tế là hai trong các tiêu chí đánh giá công nghệ.', true, 'B'],
      ['In 3D phù hợp với đơn 1 chiếc vì không phải làm khuôn.', true, 'H'],
      ['Ép nhựa phù hợp với đơn 10 000 chiếc vì năng suất cao.', true, 'H'],
      ['Một công nghệ tốt sẽ phù hợp nhất với cả hai đơn hàng.', false, 'H']]],
    ['Bạn Minh thích lắp mạch điện, cẩn thận, học tốt Toán và Vật lí, đang tìm hiểu ngành điện, điện tử và viễn thông.', [
      ['Biết sử dụng thiết bị đo kiểm, lắp ráp mạch là yêu cầu của ngành này.', true, 'B'],
      ['Sở thích và sự cẩn thận của Minh phù hợp với yêu cầu của ngành.', true, 'H'],
      ['Minh chỉ cần xét mức lương, không cần tìm hiểu thị trường lao động.', false, 'H'],
      ['Người học ngành này chỉ có thể làm việc tại các trường học.', false, 'H']]],
  ],
  II: [
    ['Trên khổ giấy A4, một học sinh vẽ chi tiết dài 80 mm theo tỉ lệ 2 : 1.', [
      ['Khung tên được đặt ở góc phải phía dưới bản vẽ.', true, 'B'],
      ['Tỉ lệ 2 : 1 là tỉ lệ thu nhỏ.', false, 'B'],
      ['Đoạn thẳng biểu diễn chiều dài chi tiết dài 160 mm.', true, 'H'],
      ['Số kích thước ghi trên bản vẽ là 160.', false, 'H']]],
    ['Vật thể đối xứng có một lỗ trụ suốt ở giữa, được biểu diễn bằng hình cắt.', [
      ['Hình cắt gồm mặt cắt và hình chiếu phần vật thể phía sau mặt phẳng cắt.', true, 'B'],
      ['Vị trí mặt phẳng cắt được vẽ bằng nét lượn sóng.', false, 'B'],
      ['Có thể dùng hình cắt một nửa vì vật thể đối xứng.', true, 'H'],
      ['Trên hình cắt, phần lỗ trụ cũng phải vẽ kí hiệu vật liệu.', false, 'H']]],
    ['Bản vẽ lắp một bộ giá đỡ gồm tấm đỡ, hai giá đỡ, bốn vít M10 × 30, trục, đai ốc và con lăn.', [
      ['Bảng kê cho biết tên, số lượng, vật liệu của các chi tiết.', true, 'B'],
      ['Bản vẽ lắp thể hiện vị trí tương quan giữa các chi tiết.', true, 'B'],
      ['Chỉ cần bản vẽ lắp này là đủ kích thước để chế tạo từng chi tiết.', false, 'H'],
      ['Có thể tô màu khác nhau cho các chi tiết để phân biệt ranh giới khi đọc.', true, 'H']]],
    ['Khối hộp dài 50, rộng 30, cao 20 (mm) được vẽ hình chiếu trục đo vuông góc đều và xiên góc cân.', [
      ['Trong hình chiếu trục đo vuông góc đều, ba góc trục đo bằng nhau và bằng 120°.', true, 'B'],
      ['Theo hệ số quy ước, cạnh rộng 30 vẽ dài 30 mm trong trục đo vuông góc đều.', true, 'H'],
      ['Cạnh rộng 30 vẽ dài 30 mm trong trục đo xiên góc cân.', false, 'H'],
      ['Cạnh cao 20 có cùng độ dài trên cả hai hình.', true, 'H']]],
    ['Bản vẽ ngôi nhà hai tầng gồm mặt đứng, mặt bằng tầng 1, mặt bằng tầng 2 và mặt cắt A–A đi qua cầu thang.', [
      ['Mặt đứng thể hiện hình dáng kiến trúc bên ngoài ngôi nhà.', true, 'B'],
      ['Muốn biết chiều cao mỗi tầng, đọc mặt cắt A–A.', true, 'H'],
      ['Muốn biết số phòng ở tầng 2, chỉ cần đọc mặt đứng.', false, 'H'],
      ['Vị trí của mặt phẳng cắt A–A được ghi trên mặt bằng tầng 1.', true, 'H']]],
    ['Một bu lông có kí hiệu ren M16 × 1,5 LH được vẽ theo quy ước.', [
      ['Đường đỉnh ren nhìn thấy vẽ bằng nét liền đậm.', true, 'B'],
      ['Bu lông có ren xoắn trái.', true, 'H'],
      ['Bu lông lắp được với đai ốc M16 × 1,5 xoắn phải.', false, 'H'],
      ['Trên bản vẽ mối ghép, phần ren ăn khớp được vẽ theo ren của bu lông.', true, 'H']]],
    ['Bạn Hoa vẽ phác hình chiếu phối cảnh một điểm tụ của một khối hộp.', [
      ['Điểm tụ được chọn trên đường chân trời.', true, 'B'],
      ['Mặt trước của khối hộp song song với mặt tranh nên giữ nguyên hình chữ nhật.', true, 'H'],
      ['Các cạnh vuông góc với mặt tranh vẫn vẽ song song với nhau.', false, 'H'],
      ['Có thể đo trực tiếp chiều rộng thật của khối hộp trên hình phối cảnh.', false, 'H']]],
  ],
  III: [
    ['Nhà Nam phơi quần áo ngoài trời và nhiều lần bị ướt do mưa khi không có ai ở nhà. Nam muốn thiết kế giàn phơi tự che mưa.', [
      ['Xác định vấn đề cần trả lời: vấn đề là gì, ai gặp, vì sao cần giải quyết.', true, 'B'],
      ['Tìm hiểu tổng quan được thực hiện sau khi lập hồ sơ kĩ thuật.', false, 'B'],
      ['Nghiên cứu các giàn phơi đã bán giúp Nam kế thừa giải pháp có sẵn.', true, 'H'],
      ['Nam nên chọn ngay ý tưởng đầu tiên để tiết kiệm thời gian.', false, 'H']]],
    ['Một nhóm thiết kế ghế cho học sinh lớp 1.', [
      ['Nhân trắc thể hiện mối quan hệ giữa hình thể con người và sản phẩm.', true, 'B'],
      ['Tài chính và công nghệ là các yếu tố về sản phẩm.', false, 'B'],
      ['Chiều cao mặt ghế cần dựa vào chiều dài chân của học sinh lớp 1.', true, 'H'],
      ['Bo tròn các góc ghế chỉ nhằm làm đẹp, không liên quan đến an toàn.', false, 'H']]],
    ['Nhóm học sinh dùng một số phương pháp để cải tiến chiếc cặp sách.', [
      ['SCAMPER là phương pháp tư duy sáng tạo để cải tiến sản phẩm.', true, 'B'],
      ['Sơ đồ tư duy là một phương pháp hỗ trợ thiết kế.', true, 'B'],
      ['Phiếu hỏi giúp nhóm biết nhu cầu của nhiều bạn dùng cặp.', true, 'H'],
      ['Khi động não, cần phê phán và loại bỏ ngay từng ý tưởng vừa nêu.', false, 'H']]],
    ['Trường phát động thiết kế hộp đựng bút từ vật liệu đã qua sử dụng.', [
      ['Tiết kiệm tài nguyên là một nguyên tắc phát triển bền vững.', true, 'B'],
      ['Tối thiểu tài chính nghĩa là luôn chọn sản phẩm kém chất lượng.', false, 'B'],
      ['Dùng vỏ hộp giấy cũ góp phần bảo vệ môi trường.', true, 'H'],
      ['Bớt các chi tiết trang trí không cần thiết là áp dụng nguyên tắc đơn giản hóa.', true, 'H']]],
    ['Nhóm thực hiện dự án thiết bị lọc nước giếng khoan, yêu cầu lọc được 10 lít mỗi giờ.', [
      ['Cát, sỏi và than hoạt tính là các vật liệu lọc nước.', true, 'B'],
      ['Yêu cầu 10 lít mỗi giờ dùng để kiểm chứng sản phẩm mẫu.', true, 'H'],
      ['Nước trong bằng mắt thường là đủ để kết luận nước đạt tiêu chuẩn.', false, 'H'],
      ['Nếu mẫu chỉ lọc được 4 lít mỗi giờ, nhóm cần điều chỉnh rồi thử lại.', true, 'H']]],
    ['Một công ti cải tiến đèn học: bỏ bớt nút bấm, dùng đèn LED và vỏ nhựa tái chế.', [
      ['Nguyên tắc tối ưu gồm cả nguyên tắc đơn giản hóa.', true, 'B'],
      ['Bỏ bớt nút bấm mà vẫn đủ chức năng là đơn giản hóa thiết kế.', true, 'H'],
      ['Dùng đèn LED và vỏ tái chế không liên quan đến phát triển bền vững.', false, 'H'],
      ['Công ti cần thử nghiệm lại đèn sau khi thay đổi thiết kế.', true, 'H']]],
    ['Điện thoại di động đã thay đổi từ loại có phím bấm sang màn hình cảm ứng.', [
      ['Thiết kế kĩ thuật có vai trò phát triển sản phẩm.', true, 'B'],
      ['Công nghệ màn hình cảm ứng đã ảnh hưởng đến kiểu dáng điện thoại.', true, 'H'],
      ['Khi có sản phẩm mới, vòng đời của điện thoại phím bấm luôn kéo dài thêm.', false, 'H'],
      ['Sự thay đổi này không liên quan đến yếu tố công nghệ.', false, 'H']]],
  ],
}

// [prompt, [[criterion, points] ...]]; every essay is worth 1.5 points
export const grade10ExtraEssays = {
  I: [
    ['Nồi cơm điện tự chuyển sang chế độ giữ ấm khi cơm chín. a) Nêu đầu vào, bộ phận xử lí, đầu ra của nồi. b) Cho biết đây là hệ thống mạch hở hay mạch kín và giải thích. c) Nêu hiện tượng xảy ra nếu bộ phận cảm nhận nhiệt độ bị hỏng.', [
      ['a) Đầu vào: gạo, nước, điện năng', 0.25],
      ['a) Bộ phận xử lí: bộ phận đốt nóng và điều khiển; đầu ra: cơm chín, nhiệt', 0.5],
      ['b) Mạch kín, vì nhiệt độ nồi được phản hồi để chuyển chế độ', 0.5],
      ['c) Nồi không tự chuyển sang giữ ấm đúng lúc, cơm có thể cháy hoặc không chín', 0.25]]],
    ['Gia đình em cần chọn giữa quạt cây và quạt trần cho phòng khách rộng, thường có đông người. a) Nêu bốn tiêu chí dùng để so sánh. b) So sánh hai loại quạt theo các tiêu chí đó. c) Kết luận nên chọn loại nào và giải thích.', [
      ['a) Đủ bốn tiêu chí hợp lí (tính năng, độ bền, giá thành, thẩm mĩ, môi trường, chỗ chiếm…)', 0.5],
      ['b) So sánh đúng từng tiêu chí: quạt trần mát toàn phòng, không chiếm chỗ; quạt cây rẻ, dễ di chuyển', 0.5],
      ['c) Kết luận phù hợp với bối cảnh phòng rộng, đông người và có lí do từ bảng so sánh', 0.5]]],
    ['Lấy một ví dụ về công nghệ đang được dùng ở địa phương em. a) Mô tả ngắn công nghệ đó. b) Phân tích một tác động tích cực và một tác động tiêu cực. c) Đề xuất một cách hạn chế tác động tiêu cực.', [
      ['a) Nêu đúng tên và mô tả được công nghệ dùng để làm gì', 0.25],
      ['b) Một tác động tích cực, có giải thích', 0.5],
      ['b) Một tác động tiêu cực, có giải thích', 0.5],
      ['c) Đề xuất khả thi, gắn với tác động tiêu cực đã nêu', 0.25]]],
    ['So sánh cách mạng công nghiệp lần thứ ba và lần thứ tư. a) Nêu đặc trưng của mỗi lần. b) Lấy một ví dụ sản phẩm hoặc quy trình cho mỗi lần. c) Theo em, học sinh cần chuẩn bị gì để thích ứng với lần thứ tư?', [
      ['a) Lần ba: công nghệ thông tin và tự động hóa', 0.25],
      ['a) Lần tư: công nghệ số, tính kết nối và trí tuệ nhân tạo', 0.25],
      ['b) Hai ví dụ đúng (dây chuyền tự động, máy tính; nhà thông minh, xe tự lái…)', 0.5],
      ['c) Ít nhất hai việc cụ thể: kĩ năng số, tự học, ngoại ngữ, làm việc nhóm…', 0.5]]],
  ],
  II: [
    ['Khối hộp chữ nhật dài 80 mm, rộng 40 mm, cao 50 mm có một lỗ trụ suốt đường kính 20 mm theo phương thẳng đứng, tâm ở chính giữa mặt trên. Vẽ hình cắt toàn bộ ở vị trí hình chiếu đứng (hướng chiếu nhìn vào mặt 80 × 50) và hình chiếu bằng theo phương pháp chiếu góc thứ nhất, ghi các kích thước.', [
      ['Bố trí đúng: hình chiếu bằng nằm dưới hình cắt đứng', 0.25],
      ['Hình cắt đứng: hình chữ nhật 80 × 50, hai đường sinh của lỗ vẽ nét liền đậm cách nhau 20 mm', 0.5],
      ['Kí hiệu vật liệu ở hai phần đặc, không gạch vào lỗ', 0.25],
      ['Hình chiếu bằng: hình chữ nhật 80 × 40, đường tròn Ø20 ở giữa, có đường tâm', 0.25],
      ['Ghi đủ kích thước 80, 40, 50, Ø20 đúng quy định', 0.25]]],
    ['Vật thể là khối chữ L: hộp bao ngoài dài 60 mm, rộng 40 mm, cao 40 mm, bị cắt bỏ ở phía trên bên phải một khối dài 30 mm, rộng 40 mm, cao 20 mm. a) Nêu các bước vẽ hình chiếu trục đo. b) Vẽ hình chiếu trục đo xiên góc cân của vật thể.', [
      ['a) Đủ bốn bước: gắn hệ trục; vẽ hộp bao; vẽ các thành phần; tẩy nét phụ, tô đậm', 0.5],
      ['b) Đúng góc trục đo: x′O′z′ = 90°, hai góc còn lại 135°', 0.25],
      ['b) Chiều rộng vẽ 20 mm (q = 0,5); chiều dài 60, chiều cao 40 giữ nguyên', 0.25],
      ['b) Phần cắt đúng vị trí, dài 30 và cao 20', 0.25],
      ['b) Tô đậm cạnh thấy, tẩy nét phụ và cạnh khuất', 0.25]]],
    ['Một trục có ren ngoài M20 × 2 ở đầu trục, dài 40 mm, và một đai ốc lắp với đoạn ren đó. a) Giải thích kí hiệu M20 × 2. b) Nêu quy ước nét vẽ của đường đỉnh ren, đường chân ren, đường giới hạn ren và vòng chân ren nhìn thấy. c) Đai ốc cần thỏa mãn những điều kiện nào để lắp được với trục?', [
      ['a) Ren hệ mét, đường kính 20 mm, bước ren 2 mm, xoắn phải', 0.5],
      ['b) Đỉnh ren và giới hạn ren: nét liền đậm; chân ren: nét liền mảnh', 0.25],
      ['b) Vòng chân ren: hở khoảng 3/4 vòng, nét liền mảnh', 0.25],
      ['c) Cùng dạng ren, đường kính, bước ren và hướng xoắn', 0.5]]],
  ],
  III: [
    ['Nước giếng nhà em có mùi và cặn. Em thiết kế một thiết bị lọc nước đơn giản. a) Nêu vấn đề và ba yêu cầu đo được của sản phẩm. b) Đề xuất các lớp vật liệu lọc theo thứ tự và giải thích. c) Nêu cách kiểm chứng sản phẩm và cách xử lí khi chưa đạt.', [
      ['a) Nêu đúng vấn đề: nước có mùi, cặn, chưa dùng sinh hoạt được', 0.25],
      ['a) Ba yêu cầu đo được: lưu lượng, độ pH, chỉ số TDS, kích thước, chi phí…', 0.25],
      ['b) Các lớp hợp lí (bông, vải giữ cặn; cát, sỏi; than hoạt tính khử mùi) và có giải thích', 0.5],
      ['c) Đo nước sau lọc, so với từng yêu cầu', 0.25],
      ['c) Chưa đạt: điều chỉnh vật liệu hoặc thứ tự lớp rồi thử lại', 0.25]]],
    ['Quan sát một chiếc ghế học sinh trong lớp em. a) Phân tích ba yếu tố về sản phẩm ảnh hưởng đến thiết kế chiếc ghế. b) Chỉ ra một điểm chưa hợp lí. c) Đề xuất cải tiến và cho biết đã áp dụng nguyên tắc thiết kế nào.', [
      ['a) Ba yếu tố đúng (nhân trắc, an toàn, thẩm mĩ, bền vững…), mỗi yếu tố gắn với chi tiết của ghế', 0.75],
      ['b) Điểm chưa hợp lí cụ thể, có căn cứ', 0.25],
      ['c) Cải tiến khả thi, giải quyết đúng điểm đã nêu', 0.25],
      ['c) Nêu đúng nguyên tắc: đơn giản hóa, tối thiểu tài chính, tiết kiệm tài nguyên…', 0.25]]],
    ['Học sinh thường ngồi học quá sát vở. Em được giao thiết kế dụng cụ nhắc tư thế ngồi. a) Nêu các bước của quy trình thiết kế kĩ thuật theo đúng thứ tự. b) Với hai bước em chọn, nêu phương pháp hỗ trợ phù hợp và cách dùng. c) Nêu một tiêu chí về khoảng cách từ mắt đến vở và cách kiểm tra tiêu chí đó.', [
      ['a) Đủ bảy bước, đúng thứ tự', 0.5],
      ['b) Hai phương pháp phù hợp (điều tra, động não, SCAMPER…) và nêu được cách dùng', 0.5],
      ['c) Tiêu chí: nhắc khi mắt gần vở hơn khoảng 25 – 30 cm', 0.25],
      ['c) Cách kiểm tra: đo khoảng cách lúc dụng cụ báo, thử nhiều lần', 0.25]]],
  ],
}

// Two items per test: tests 1 and 2 share nothing, tests 3 and 4 pair the same items another way
const PAIRS = [[0, 1], [2, 3], [0, 2], [1, 3]]

const patternOf = (items) => items.map((item) => item.level).join('')

const clusterPool = (chapter) => [
  ...sampleExam(10).trueFalse.filter((item) => item.chapter === chapter),
  ...grade10ExtraClusters[chapter].map(([stem, items], index) => ({
    key: `10-tfx-${chapter}-${index}`, chapter, stem, items: items.map(([text, truth, level]) => ({ text, truth, level })),
  })),
]

const essayPool = (chapter) => [
  ...sampleExam(10).essays.filter((item) => item.chapter === chapter),
  ...grade10ExtraEssays[chapter].map(([prompt, rubric], index) => ({
    key: `10-essayx-${chapter}-${index}`, chapter, prompt, rubric: rubric.map(([text, points]) => ({ text, points })),
    points: rubric.reduce((sum, [, points]) => sum + points, 0),
  })),
]

// Questions of one chapter and level, one lesson after another, so any run of neighbours covers many lessons
const questionPool = (chapter, level) => {
  const { lessons: [first, last] } = BLUEPRINTS[10].find((item) => item.code === chapter)
  const pool = allThptQuestions().filter((q) => q.grade === 10 && q.level === level && q.lesson >= first && q.lesson <= last)
  const rounds = []
  const seen = {}
  for (const question of pool) {
    seen[question.lesson] = (seen[question.lesson] ?? -1) + 1
    ;(rounds[seen[question.lesson]] ||= []).push(question)
  }
  return rounds.flat()
}

const pickQuestions = (chapter, level, count, number) => {
  const pool = questionPool(chapter, level)
  return Array.from({ length: count }, (_, index) => pool[((number - 1) * count + index) % pool.length]).map((q) => ({
    key: `10-set-${q.key}`, chapter, level, text: q.text, options: arrangeOptions(q), correct: q.correct,
    explanation: q.explanation, source: 'set',
  }))
}

const chapterPlan = (scope) => (scope === 'year'
  ? BLUEPRINTS[10]
  : [{ code: scope, ...CHAPTER_TEST }])

export const buildGrade10Test = (scope, number) => {
  const multipleChoice = []
  const trueFalse = []
  const essays = []
  for (const chapter of chapterPlan(scope)) {
    multipleChoice.push(...pickQuestions(chapter.code, 'B', chapter.mcB, number), ...pickQuestions(chapter.code, 'H', chapter.mcH, number))
    const clusters = clusterPool(chapter.code)
    const used = {}
    for (const pattern of chapter.tf) {
      const pool = clusters.filter((item) => patternOf(item.items) === pattern)
      const position = used[pattern] ?? 0
      used[pattern] = position + 1
      const single = chapter.tf.filter((item) => item === pattern).length === 1
      trueFalse.push(pool[single ? number - 1 : PAIRS[number - 1][position]])
    }
    const pool = essayPool(chapter.code)
    if (chapter.essays === 1) essays.push(pool[number - 1])
    if (chapter.essays === 2) essays.push(...PAIRS[number - 1].map((index) => pool[index]))
  }
  return { grade: 10, source: 'set', scope, number, minutes: CHAPTER_EXAM.minutes, multipleChoice, trueFalse, essays }
}

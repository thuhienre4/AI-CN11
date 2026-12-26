// In-depth notes for the 22 grade 10 lessons, keyed by lesson number. They follow the order of the teacher's slides
// for Công nghệ 10 – Thiết kế và công nghệ (Kết nối tri thức). Drafted with AI assistance; a teacher should review them.
// table: { caption, head, rows }; example: { problem, steps, answer }
export const grade10DeepLessons = {
  1: {
    sections: [
      { title: 'I. Khoa học, kĩ thuật, công nghệ', points: [
        'Khoa học là hệ thống tri thức về quy luật và sự vận động của vật chất, của tự nhiên, xã hội, tư duy. Người làm: nhà khoa học.',
        'Kĩ thuật là ứng dụng nguyên lí khoa học vào thiết kế, chế tạo, vận hành máy móc, công trình, quy trình một cách hiệu quả và kinh tế. Người làm: kĩ sư.',
        'Công nghệ là giải pháp, quy trình, bí quyết kĩ thuật, có hoặc không kèm công cụ, phương tiện, dùng để biến đổi nguồn lực thành sản phẩm, dịch vụ.',
      ] },
      { title: 'Mối liên hệ', points: [
        'Khoa học là cơ sở của kĩ thuật; kĩ thuật thúc đẩy khoa học phát triển.',
        'Kĩ thuật tạo ra công nghệ mới dựa trên công nghệ hiện có.',
        'Công nghệ thúc đẩy khoa học; khoa học là cơ sở để phát triển công nghệ.',
      ] },
      { title: 'II. Công nghệ với tự nhiên, con người, xã hội', points: [
        'Tự nhiên: giúp khám phá, xử lí môi trường, phòng chống thiên tai; nhưng có thể làm cạn kiệt tài nguyên, ô nhiễm.',
        'Con người: cuộc sống tiện nghi, năng suất cao; nhưng có nguy cơ mất việc, lệ thuộc thiết bị.',
        'Xã hội: thúc đẩy kinh tế, quản lí tốt hơn; nhưng làm thay đổi lối sống, giảm giao tiếp trực tiếp.',
      ] },
    ],
    table: { caption: 'Ba phương pháp trồng cây', head: ['Phương pháp', 'Ưu điểm', 'Nhược điểm'], rows: [
      ['Địa canh', 'Chi phí thấp, dễ làm', 'Tốn công, dễ dùng nhiều thuốc và phân bón'],
      ['Thủy canh', 'Năng suất cao, rút ngắn thời gian', 'Hợp với một số cây ngắn ngày, yêu cầu kĩ thuật cao'],
      ['Khí canh', 'Tiết kiệm nước hơn thủy canh, sản phẩm sạch', 'Chi phí đầu tư và vận hành cao'],
    ] },
    example: { problem: 'Dùng đòn bẩy để dịch chuyển tảng đá. Chỉ ra vấn đề, giải pháp kĩ thuật và cơ sở khoa học.', steps: [
      'Vấn đề: tảng đá quá nặng, sức người không đẩy được.',
      'Giải pháp: dùng thanh cứng đặt trên điểm tựa làm đòn bẩy.',
      'Cơ sở khoa học: cánh tay đòn của lực tác dụng càng dài thì lực cần dùng càng nhỏ.',
    ], answer: 'Kĩ thuật đã ứng dụng nguyên lí đòn bẩy của Vật lí để giải quyết một vấn đề thực tế.' },
    mistakes: ['Cho rằng công nghệ chỉ là máy móc: quy trình và bí quyết cũng là công nghệ.', 'Nhầm phát hiện ra quy luật (khoa học) với chế tạo ra thiết bị (kĩ thuật).'],
  },
  2: {
    sections: [
      { title: 'I. Khái niệm', points: ['Hệ thống kĩ thuật là mô hình tổng thể chỉ ra mối quan hệ, tương tác kĩ thuật giữa đầu vào, đầu ra và tiến trình kĩ thuật.'] },
      { title: 'II. Cấu trúc', points: [
        'Đầu vào: vật liệu, năng lượng, thông tin cần xử lí.',
        'Bộ phận xử lí: biến đổi, vận chuyển hoặc lưu trữ vật liệu, năng lượng, thông tin.',
        'Đầu ra: vật liệu, năng lượng, thông tin đã xử lí.',
      ] },
      { title: 'Mạch hở và mạch kín', points: [
        'Mạch hở: không có tín hiệu phản hồi. Ví dụ: máy xay sinh tố.',
        'Mạch kín: có tín hiệu phản hồi, tự điều chỉnh. Ví dụ: máy điều hòa nhiệt độ. Thường dùng trong điều khiển, tự động hóa.',
      ] },
    ],
    table: { caption: 'Phân tích một số hệ thống', head: ['Hệ thống', 'Đầu vào', 'Xử lí', 'Đầu ra', 'Loại mạch'], rows: [
      ['Báo cháy', 'Đầu báo khói, đầu báo nhiệt, nút ấn', 'Tủ trung tâm', 'Chuông, đèn chớp', '—'],
      ['Máy tăng âm', 'Tín hiệu âm', 'Bộ khuếch đại', 'Âm lượng của loa', '—'],
      ['Máy xay sinh tố', 'Nguyên liệu', 'Máy xay', 'Hỗn hợp đã xay', 'Hở'],
      ['Máy điều hòa', 'Nhiệt độ cài đặt', 'Máy điều hòa', 'Không khí đạt nhiệt độ cài đặt', 'Kín'],
    ] },
    example: { problem: 'Bàn là có rơ le nhiệt là hệ thống mạch hở hay mạch kín?', steps: [
      'Đầu vào: điện năng, mức nhiệt cài đặt. Xử lí: biến điện năng thành nhiệt năng. Đầu ra: nhiệt độ mặt đế.',
      'Rơ le cảm nhận nhiệt độ mặt đế rồi đóng, ngắt điện.',
      'Vậy đầu ra được đưa trở lại để điều chỉnh.',
    ], answer: 'Mạch kín, vì có tín hiệu phản hồi về nhiệt độ.' },
    mistakes: ['Nghĩ hệ thống báo cháy cần đủ mọi đầu vào mới chạy: chỉ cần một tín hiệu.', 'Hiểu mạch kín là có vỏ kín: tiêu chí là có tín hiệu phản hồi.'],
  },
  3: {
    sections: [
      { title: 'I. Luyện kim, cơ khí', points: [
        'Luyện kim: điều chế kim loại, hợp kim từ quặng; sản phẩm là kim loại đen hoặc màu ở dạng thô.',
        'Đúc: nấu chảy kim loại rồi rót vào khuôn (khuôn cát, khuôn kim loại, li tâm, áp lực, mẫu nóng chảy).',
        'Gia công cắt gọt: lấy đi một phần kim loại của phôi (tiện, phay, bào, mài); độ chính xác, độ nhẵn cao.',
        'Gia công áp lực: dựa vào tính dẻo, dùng ngoại lực làm biến dạng (cán, kéo, rèn, dập).',
        'Hàn: nung nóng chỗ nối đến chảy hoặc dẻo, tạo mối ghép không tháo được.',
      ] },
      { title: 'II. Điện, điện tử', points: [
        'Sản xuất điện năng: biến đổi năng lượng khác thành điện năng (thủy điện, nhiệt điện, hạt nhân, gió).',
        'Điện – quang: điện năng thành quang năng (đèn sợi đốt, phóng điện, LED).',
        'Điện – cơ: điện năng thành cơ năng, dạng quay (động cơ) hoặc tịnh tiến (van điện từ, rơ le).',
        'Điều khiển và tự động hóa: tự động các quá trình sản xuất.',
        'Truyền thông không dây: Wi-Fi, Bluetooth, mạng di động.',
      ] },
    ],
    table: { caption: 'Chọn công nghệ theo yêu cầu', head: ['Yêu cầu', 'Công nghệ phù hợp'], rows: [
      ['Vật có hình dạng phức tạp, làm nhiều chiếc', 'Đúc'],
      ['Bề mặt nhẵn, kích thước chính xác', 'Gia công cắt gọt'],
      ['Tạo phôi thanh, tấm', 'Cán, kéo'],
      ['Nối khung thép chắc chắn, không cần tháo', 'Hàn'],
    ] },
    example: { problem: 'Phân biệt nguyên lí đúc li tâm và đúc áp lực.', steps: [
      'Đúc li tâm: khuôn quay, lực li tâm đẩy kim loại lỏng ra thành khuôn, tạo vật tròn xoay như ống.',
      'Đúc áp lực: pít tông ép kim loại lỏng qua đường dẫn, điền đầy lòng khuôn.',
    ], answer: 'Khác nhau ở lực đưa kim loại vào khuôn: lực li tâm và lực ép của pít tông.' },
    mistakes: ['Lẫn luyện kim (tạo ra kim loại) với đúc (tạo hình sản phẩm từ kim loại).', 'Cho rằng công nghệ điện – cơ chỉ có dạng quay.'],
  },
  4: {
    sections: [
      { title: 'I. Khái niệm', points: ['Công nghệ mới có giải pháp kĩ thuật phát triển hơn so với công nghệ hiện tại ở một lĩnh vực trong đời sống hoặc sản xuất.'] },
      { title: 'II. Các công nghệ mới', points: [
        'Nano: phân tích, chế tạo, ứng dụng vật liệu có cấu trúc từ 1 đến 100 nm.',
        'CAD/CAM/CNC: thiết kế trên máy tính, lập quy trình gia công, gia công trên máy điều khiển số.',
        'In 3D: phân tách mô hình 3D thành các lớp 2D rồi đắp chồng tuần tự.',
        'Năng lượng tái tạo: chuyển hóa từ nguồn liên tục như gió, mặt trời, nước, địa nhiệt.',
        'Trí tuệ nhân tạo (AI): mô phỏng hoạt động trí tuệ của con người bằng máy.',
        'Internet vạn vật (IoT): kết nối, thu thập, trao đổi dữ liệu giữa các thiết bị qua Internet.',
        'Robot thông minh: robot dùng AI để nhận thức, ra quyết định tốt hơn robot truyền thống.',
      ] },
    ],
    table: { caption: 'Vai trò trong chuỗi CAD/CAM/CNC', head: ['Khâu', 'Việc làm', 'Kết quả'], rows: [
      ['CAD', 'Thiết kế trên máy tính', 'Mô hình chi tiết'],
      ['CAM', 'Lập quy trình công nghệ gia công', 'Chương trình gia công'],
      ['CNC', 'Gia công trên máy điều khiển số', 'Chi tiết thực'],
    ] },
    example: { problem: 'Đèn tự sáng khi có người, gửi thông báo về điện thoại. Có những công nghệ nào?', steps: [
      'Cảm biến và bộ điều khiển tự bật đèn: điều khiển, tự động hóa.',
      'Gửi dữ liệu qua Internet: Internet vạn vật.',
      'Nếu hệ thống tự học thói quen người dùng: có thêm trí tuệ nhân tạo.',
    ], answer: 'Tự động hóa và IoT; chỉ tính là AI khi hệ thống biết học, suy luận từ dữ liệu.' },
    mistakes: ['Gọi mọi thiết bị tự động là AI.', 'Xếp điện than vào năng lượng tái tạo.', 'Nhầm vai trò CAD (thiết kế) với CAM (lập quy trình gia công).'],
  },
  5: {
    sections: [
      { title: 'I. Khái quát', points: [
        'Đánh giá công nghệ là nhận định, phán đoán dựa trên phân tích thông tin, đối chiếu với tiêu chí để lựa chọn, phát triển, kiểm soát công nghệ.',
        'Mục đích: nhận biết mặt tích cực, tiêu cực; chọn thiết bị cho bản thân, gia đình; chọn công nghệ cho dự án khoa học kĩ thuật.',
      ] },
      { title: 'II. Tiêu chí', points: [
        'Đánh giá công nghệ: hiệu quả, độ tin cậy, kinh tế, môi trường.',
        'Đánh giá sản phẩm công nghệ: cấu tạo, tính năng, độ bền, tính thẩm mĩ, giá thành, tác động môi trường.',
      ] },
    ],
    table: { caption: 'Làm thìa nhựa: ép nhựa hay in 3D?', head: ['Tiêu chí', 'Ép nhựa', 'In 3D'], rows: [
      ['Hiệu quả', 'Năng suất cao, bề mặt đẹp', 'Năng suất thấp, bề mặt kém nhẵn'],
      ['Độ tin cậy', 'Cao', 'Cao'],
      ['Kinh tế', 'Rẻ khi làm hàng loạt, phải làm khuôn', 'Đắt mỗi chiếc, không cần khuôn'],
      ['Môi trường', 'Tương đương', 'Tương đương'],
    ] },
    example: { problem: 'Phòng ngủ nhỏ, một người dùng: chọn quạt cây hay quạt trần?', steps: [
      'Nhu cầu: làm mát một vị trí, có thể chuyển sang phòng khác.',
      'Quạt cây: rẻ, dễ di chuyển, tập trung gió. Quạt trần: mát toàn phòng, giá cao, cố định.',
      'Đối chiếu nhu cầu với từng tiêu chí.',
    ], answer: 'Quạt cây phù hợp hơn trong bối cảnh này; phòng khách đông người thì kết luận có thể ngược lại.' },
    mistakes: ['Kết luận công nghệ này luôn tốt hơn công nghệ kia mà không nêu bối cảnh.', 'Chỉ xét giá mua, bỏ qua chi phí sử dụng.'],
  },
  6: {
    sections: [
      { title: 'I. Khái quát', points: [
        'Cách mạng công nghiệp là cuộc cách mạng trong sản xuất, ứng dụng thành tựu khoa học, công nghệ, làm thay đổi sâu sắc đời sống xã hội.',
        'Chỉ diễn ra khi có sự đột phá về công nghệ.',
      ] },
      { title: 'II. Tác động chính', points: [
        'Lần 1: cơ giới hóa, thúc đẩy đô thị hóa và công nghiệp.',
        'Lần 2: điện khí hóa, sản xuất hàng loạt, nhiều ngành nghề mới.',
        'Lần 3: máy tính và tự động hóa giảm giá thành, kết nối thông tin toàn cầu.',
        'Lần 4: kết nối và trí tuệ nhân tạo, hình thành chính phủ số, kinh tế số, xã hội số.',
      ] },
    ],
    table: { caption: 'Bốn cuộc cách mạng công nghiệp', head: ['Lần', 'Thời gian', 'Đặc trưng', 'Thành tựu tiêu biểu'], rows: [
      ['1', 'Cuối thế kỉ XVIII, từ Anh', 'Động cơ hơi nước, cơ giới hóa', 'Máy hơi nước của James Watt, máy dệt'],
      ['2', 'Cuối thế kỉ XIX', 'Năng lượng điện, sản xuất hàng loạt', 'Nhà máy điện của Edison (1882), ô tô'],
      ['3', 'Những năm 70 thế kỉ XX', 'Công nghệ thông tin, tự động hóa', 'Máy tính, Internet, robot'],
      ['4', 'Thuật ngữ Công nghiệp 4.0 xuất hiện ở Đức năm 2011', 'Công nghệ số, kết nối, trí tuệ nhân tạo', 'AI, IoT, dữ liệu lớn'],
    ] },
    example: { problem: 'Robot hàn chạy đúng chương trình lập sẵn thuộc đặc trưng lần thứ mấy? Khi nào thuộc lần thứ tư?', steps: [
      'Chạy theo chương trình cố định là tự động hóa: lần thứ ba.',
      'Nếu robot kết nối mạng, phân tích dữ liệu, tự điều chỉnh nhờ AI: lần thứ tư.',
    ], answer: 'Dấu hiệu phân biệt là tính kết nối và trí tuệ, không phải việc có robot hay không.' },
    mistakes: ['Nhầm điện năng (lần 2) với công nghệ thông tin (lần 3).', 'Cho rằng cứ có máy tính là Công nghiệp 4.0.'],
  },
  7: {
    sections: [
      { title: 'I. Khái quát', points: [
        'Gồm nhiều nghề trong công nghiệp, nông nghiệp, thủy sản thuộc lĩnh vực kĩ thuật, công nghệ.',
        'Vai trò: trực tiếp tạo ra của cải, phát triển kinh tế, liên tục cải tiến sản phẩm.',
      ] },
      { title: 'II. Hai nhóm ngành tiêu biểu', points: [
        'Cơ khí: chế tạo máy, sửa chữa cơ khí, khuôn mẫu, hàn, lập trình và vận hành máy CNC.',
        'Điện, điện tử, viễn thông: hệ thống điện, lắp đặt và điều khiển điện công nghiệp, vận hành nhà máy điện gió, mặt trời.',
      ] },
      { title: 'III. Thị trường lao động', points: [
        'Cơ khí: nhà máy, xí nghiệp, công ti, viện nghiên cứu, trường học.',
        'Điện, điện tử, viễn thông: công ti điện lực, bưu chính viễn thông, phòng thí nghiệm, khu công nghiệp.',
        'Xu hướng phụ thuộc từng lĩnh vực; nhu cầu nhân lực điện tử, viễn thông ngày càng cao.',
      ] },
    ],
    table: { caption: 'Yêu cầu của hai nhóm ngành', head: ['Yêu cầu', 'Cơ khí', 'Điện, điện tử, viễn thông'], rows: [
      ['Kiến thức, kĩ năng', 'Đọc bản vẽ, lập quy trình, vận hành máy', 'Hiểu thiết bị điện, dùng thiết bị đo, phần mềm mô phỏng'],
      ['Phẩm chất', 'Cẩn thận, kiên trì, làm việc nhóm', 'Tỉ mỉ, bình tĩnh, phản ứng nhanh'],
      ['An toàn', 'Tuân thủ tuyệt đối an toàn lao động', 'Tuân thủ tuyệt đối an toàn điện'],
    ] },
    example: { problem: 'Em thích máy móc, học khá Toán, chưa quen làm việc nhóm. Đánh giá độ phù hợp với ngành cơ khí.', steps: [
      'Phù hợp: sở thích máy móc, nền tảng Toán.',
      'Chưa đáp ứng: kĩ năng hợp tác.',
      'Kế hoạch: tham gia dự án nhóm, câu lạc bộ kĩ thuật; tìm hiểu trường đào tạo và nhu cầu tuyển dụng.',
    ], answer: 'Khá phù hợp, cần rèn thêm kĩ năng làm việc nhóm.' },
    mistakes: ['Chọn nghề chỉ theo mức lương hoặc theo bạn bè.', 'Nghĩ nghề kĩ thuật chỉ cần sức khỏe, không cần học liên tục.'],
  },
  8: {
    sections: [
      { title: 'I. Khái niệm, vai trò', points: [
        'Bản vẽ kĩ thuật là tài liệu trình bày dưới dạng hình vẽ, diễn tả hình dạng, kết cấu, kích thước, vật liệu, yêu cầu kĩ thuật của sản phẩm.',
        'Trong sản xuất: thể hiện ý tưởng, là tài liệu để chế tạo, thi công, là cơ sở kiểm tra. Trong đời sống: hướng dẫn sử dụng, bảo dưỡng, sửa chữa.',
      ] },
      { title: 'II. Tiêu chuẩn trình bày', points: [
        'Khổ giấy: A0 lớn nhất, gấp đôi lần lượt được A1, A2, A3, A4. Khung bản vẽ cách mép trái 20 mm, ba mép còn lại 10 mm; khung tên 140 × 32 mm ở góc phải phía dưới.',
        'Tỉ lệ = kích thước trên hình : kích thước thực. Chữ số kích thước luôn là số thực.',
        'Chữ viết: khổ chữ là chiều cao chữ hoa (mm); kiểu A nét rộng h/14, kiểu B nét rộng h/10.',
        'Ghi kích thước: đường kích thước và đường gióng vẽ nét liền mảnh; đơn vị milimét, không ghi đơn vị; đường kính ghi Ø, bán kính ghi R; mỗi kích thước chỉ ghi một lần.',
      ] },
    ],
    table: { caption: 'Các loại nét vẽ thường dùng', head: ['Nét vẽ', 'Ứng dụng'], rows: [
      ['Liền đậm', 'Cạnh thấy, đường bao thấy, khung bản vẽ'],
      ['Liền mảnh', 'Đường kích thước, đường gióng, đường gạch mặt cắt'],
      ['Đứt mảnh', 'Cạnh khuất, đường bao khuất'],
      ['Gạch dài chấm mảnh', 'Đường tâm, trục đối xứng'],
      ['Lượn sóng mảnh', 'Giới hạn hình cắt cục bộ'],
    ] },
    example: { problem: 'Chi tiết dài 25 mm vẽ theo tỉ lệ 4 : 1. Hình dài bao nhiêu, ghi số nào?', steps: [
      'Kích thước trên hình = 25 × 4 = 100 mm.',
      'Chữ số kích thước ghi trị số thực.',
    ], answer: 'Hình dài 100 mm, ghi số 25.' },
    mistakes: ['Ghi số đo được trên hình thay vì kích thước thực.', 'Nhầm 1 : 2 là phóng to.', 'Ghi thêm "mm" sau số kích thước.'],
  },
  9: {
    sections: [
      { title: 'Phương pháp chiếu góc thứ nhất', points: [
        'Vật thể nằm giữa người quan sát và mặt phẳng hình chiếu.',
        'Hình chiếu bằng ở dưới, hình chiếu cạnh ở bên phải hình chiếu đứng.',
      ] },
      { title: 'Phương pháp chiếu góc thứ ba', points: [
        'Mặt phẳng hình chiếu nằm giữa người quan sát và vật thể.',
        'Hình chiếu bằng ở trên, hình chiếu cạnh ở bên trái hình chiếu đứng.',
      ] },
      { title: 'Các bước vẽ hình chiếu', points: [
        'Bước 1: phân tích vật thể thành các hình đơn giản, chọn hướng chiếu.',
        'Bước 2: vẽ hình chiếu của hộp chữ nhật bao ngoài bằng nét liền mảnh.',
        'Bước 3: vẽ các bộ phận của vật thể bằng nét liền mảnh.',
        'Bước 4: hoàn thiện nét vẽ theo tiêu chuẩn.',
      ] },
    ],
    table: { caption: 'Mỗi hình chiếu cho biết kích thước nào', head: ['Hình chiếu', 'Hướng chiếu', 'Kích thước'], rows: [
      ['Đứng', 'Từ trước', 'Dài, cao'],
      ['Bằng', 'Từ trên', 'Dài, rộng'],
      ['Cạnh', 'Từ trái', 'Rộng, cao'],
    ] },
    example: { problem: 'Hộp 60 × 40 × 30 (dài × rộng × cao) có rãnh rộng 20, sâu 10 chạy suốt chiều dài ở giữa mặt trên. Rãnh hiện thế nào trên ba hình chiếu (góc thứ nhất)?', steps: [
      'Hình chiếu đứng: đáy rãnh bị khuất, vẽ một nét đứt nằm ngang cách đáy 20 mm.',
      'Hình chiếu bằng: hai mép rãnh nhìn thấy, vẽ hai nét liền đậm song song chiều dài, cách nhau 20 mm.',
      'Hình chiếu cạnh: thấy rõ rãnh hình chữ nhật rộng 20, sâu 10 ở cạnh trên.',
    ], answer: 'Hình chiếu cạnh thể hiện rõ hình dạng rãnh nhất.' },
    mistakes: ['Đặt hình chiếu cạnh bên trái khi dùng góc thứ nhất.', 'Ba hình chiếu không gióng thẳng với nhau.', 'Quên nét đứt cho cạnh khuất.'],
  },
  10: {
    sections: [
      { title: 'I. Khái niệm', points: [
        'Mặt cắt: hình biểu diễn phần vật thể nằm trên mặt phẳng cắt.',
        'Hình cắt = mặt cắt + hình chiếu của phần vật thể phía sau mặt phẳng cắt.',
        'Kí hiệu: nét gạch dài chấm đậm chỉ vị trí cắt, mũi tên chỉ hướng chiếu, chữ hoa ghi tên (A–A).',
      ] },
      { title: 'II. Phân loại', points: [
        'Hình cắt toàn bộ: dùng một mặt phẳng cắt toàn bộ vật thể.',
        'Hình cắt bán phần: một nửa hình chiếu, một nửa hình cắt; dùng cho vật thể đối xứng.',
        'Hình cắt cục bộ: cắt một phần, giới hạn bằng nét lượn sóng mảnh.',
        'Mặt cắt rời: vẽ ngoài hình chiếu, đường bao nét đậm. Mặt cắt chập: vẽ ngay trên hình chiếu, đường bao nét mảnh.',
      ] },
      { title: 'III. Các bước vẽ', points: ['Đọc các hình chiếu, hình dung vật thể.', 'Xác định vị trí cắt qua phần cần biểu diễn.', 'Vẽ hình cắt, mặt cắt và kí hiệu vật liệu.'] },
    ],
    table: { caption: 'Chọn loại hình cắt', head: ['Vật thể', 'Nên dùng'], rows: [
      ['Không đối xứng, nhiều lỗ bên trong', 'Hình cắt toàn bộ'],
      ['Đối xứng, cần thấy cả trong và ngoài', 'Hình cắt bán phần'],
      ['Đặc, chỉ có một lỗ nhỏ', 'Hình cắt cục bộ'],
      ['Cần biết tiết diện của thanh, trục', 'Mặt cắt rời hoặc chập'],
    ] },
    example: { problem: 'Ống trụ đường kính ngoài 40, đường kính trong 20, cao 60 (mm). Hình cắt toàn bộ đi qua trục trông như thế nào?', steps: [
      'Đường bao ngoài: hình chữ nhật 40 × 60.',
      'Thành trong của lỗ: hai nét liền đậm thẳng đứng cách nhau 20 mm (trước khi cắt là nét đứt).',
      'Kí hiệu vật liệu ở hai dải thành ống, mỗi dải rộng (40 − 20) : 2 = 10 mm; không gạch phần lỗ.',
    ], answer: 'Hai dải gạch vật liệu 10 × 60 ở hai bên, giữa là lỗ rộng 20.' },
    mistakes: ['Gạch vật liệu cả vào phần rỗng.', 'Vẫn vẽ nét đứt cho phần đã cắt ra và nhìn thấy.', 'Coi mặt cắt và hình cắt là một.'],
  },
  11: {
    sections: [
      { title: 'Nội dung phương pháp', points: [
        'Gắn hệ trục Oxyz theo ba chiều dài, rộng, cao của vật thể rồi chiếu song song lên một mặt phẳng.',
        'Hai thông số cơ bản: góc trục đo và hệ số biến dạng p, q, r theo ba trục.',
      ] },
      { title: 'Các bước vẽ', points: [
        'Bước 1: gắn hệ trục vào vật thể, hình dung hình dạng.',
        'Bước 2: vẽ hộp bao ngoài theo hệ số biến dạng.',
        'Bước 3: vẽ các thành phần của vật thể.',
        'Bước 4: tẩy nét phụ, cạnh khuất; tô đậm cạnh thấy.',
      ] },
    ],
    table: { caption: 'Hai loại hình chiếu trục đo', head: ['Đặc điểm', 'Vuông góc đều', 'Xiên góc cân'], rows: [
      ['Góc trục đo', 'Ba góc đều 120°', 'x′O′z′ = 90°; hai góc còn lại 135°'],
      ['Hệ số biến dạng', 'p = q = r = 1 (quy ước)', 'p = r = 1; q = 0,5'],
      ['Đường tròn', 'Thành elip ở cả ba mặt', 'Giữ nguyên trên mặt song song xOz'],
      ['Nên dùng khi', 'Có đường tròn ở nhiều mặt', 'Mặt trước có nhiều đường tròn, đường cong'],
    ] },
    example: { problem: 'Hộp 50 × 30 × 20 (dài × rộng × cao). Tính độ dài cạnh trên hai loại hình trục đo.', steps: [
      'Vuông góc đều, p = q = r = 1: 50; 30; 20.',
      'Xiên góc cân, q = 0,5: chiều rộng còn 30 × 0,5 = 15.',
    ], answer: 'Vuông góc đều: 50; 30; 20. Xiên góc cân: 50; 15; 20.' },
    mistakes: ['Quên giảm nửa chiều rộng khi vẽ xiên góc cân.', 'Vẽ các cạnh song song của vật thể thành không song song.'],
  },
  12: {
    sections: [
      { title: 'Nội dung phương pháp', points: [
        'Xây dựng bằng phép chiếu xuyên tâm. Tâm chiếu là điểm nhìn, mặt phẳng hình chiếu là mặt tranh thẳng đứng.',
        'Mặt phẳng tầm mắt đi qua điểm nhìn, cắt mặt tranh theo đường chân trời.',
        'Tạo cảm giác xa gần như quan sát thực tế; dùng cho công trình lớn: nhà cửa, cầu đường, đê đập.',
      ] },
      { title: 'Phác phối cảnh một điểm tụ', points: [
        'Bước 1: vẽ đường chân trời.', 'Bước 2: chọn điểm tụ trên đường chân trời.', 'Bước 3: vẽ hình chiếu đứng của vật thể.',
        'Bước 4: nối các điểm của hình chiếu đứng với điểm tụ.', 'Bước 5: xác định chiều rộng, vẽ các đường song song với cạnh của hình chiếu đứng.', 'Bước 6: tẩy nét trung gian, tô đậm cạnh thấy.',
      ] },
    ],
    table: { caption: 'Một và hai điểm tụ', head: ['Loại', 'Vị trí mặt tranh', 'Dấu hiệu nhận biết'], rows: [
      ['Một điểm tụ', 'Song song với một mặt của vật thể', 'Mặt trước giữ nguyên dạng'],
      ['Hai điểm tụ', 'Không song song với mặt nào', 'Nhìn thấy góc nhà, hai mặt bên cùng thu nhỏ'],
    ] },
    example: { problem: 'Ảnh chụp thẳng dọc đường ray, hai thanh ray gặp nhau ở xa. Giải thích.', steps: [
      'Hai thanh ray song song với nhau và vuông góc với mặt tranh.',
      'Các đường như vậy có hình chiếu phối cảnh cắt nhau tại điểm tụ.',
      'Điểm tụ nằm trên đường chân trời, ngang tầm mắt người chụp.',
    ], answer: 'Đó là phối cảnh một điểm tụ; thực tế hai thanh ray vẫn song song.' },
    mistakes: ['Đặt điểm tụ ngoài đường chân trời.', 'Đo kích thước thật trên hình phối cảnh.', 'Nhầm phép chiếu xuyên tâm với phép chiếu song song của trục đo.'],
  },
  13: {
    sections: [
      { title: 'I. Ren và vai trò', points: [
        'Ren ngoài (ren trục) hình thành ở mặt ngoài; ren trong (ren lỗ) hình thành ở mặt trong.',
        'Dùng để ghép nối chi tiết (bu lông, đai ốc) và truyền chuyển động (trục ê tô, kích ô tô).',
      ] },
      { title: 'II. Kí hiệu và mối ghép', points: [
        'Kí hiệu ghi dạng ren, đường kính, bước ren; ren xoắn trái ghi thêm LH.',
        'Ren trục lắp được với ren lỗ khi cùng dạng ren, đường kính, bước ren, hướng xoắn.',
        'Trên mối ghép, chỗ ăn khớp chỉ vẽ ren trục, coi như ren trục che ren lỗ.',
      ] },
    ],
    table: { caption: 'Quy ước vẽ ren', head: ['Yếu tố', 'Ren nhìn thấy', 'Ren khuất'], rows: [
      ['Đường đỉnh ren', 'Liền đậm', 'Đứt mảnh'],
      ['Đường chân ren', 'Liền mảnh', 'Đứt mảnh'],
      ['Đường giới hạn ren', 'Liền đậm', 'Đứt mảnh'],
      ['Vòng đỉnh ren', 'Kín, liền đậm', '—'],
      ['Vòng chân ren', 'Hở khoảng 3/4 vòng, liền mảnh', '—'],
    ] },
    example: { problem: 'Giải thích kí hiệu M20 × 1,5 LH.', steps: ['M: ren hệ mét.', '20: đường kính ren 20 mm.', '1,5: bước ren 1,5 mm.', 'LH: ren xoắn trái.'], answer: 'Ren hệ mét, đường kính 20 mm, bước ren 1,5 mm, xoắn trái.' },
    mistakes: ['Vẽ vòng chân ren kín.', 'Đảo nét của đỉnh ren và chân ren. Ở ren lỗ, đỉnh ren nằm phía trong (đường kính nhỏ hơn).'],
  },
  14: {
    sections: [
      { title: 'I. Bản vẽ chi tiết', points: [
        'Nội dung: hình biểu diễn, kích thước, yêu cầu kĩ thuật, khung tên.',
        'Lập bản vẽ qua bốn bước: tìm hiểu công dụng, yêu cầu; chọn phương án biểu diễn; vẽ các hình; ghi kích thước, yêu cầu kĩ thuật, khung tên.',
      ] },
      { title: 'II. Bản vẽ lắp', points: [
        'Trình bày hình dạng, vị trí tương quan của một nhóm chi tiết; dùng để lắp đặt, điều chỉnh, vận hành, kiểm tra.',
        'Nội dung: hình biểu diễn, kích thước (chung và lắp), bảng kê, khung tên.',
        'Đọc theo trình tự: khung tên, bảng kê, hình biểu diễn, kích thước, phân tích chi tiết, tổng hợp.',
      ] },
    ],
    table: { caption: 'So sánh hai loại bản vẽ', head: ['Nội dung', 'Bản vẽ chi tiết', 'Bản vẽ lắp'], rows: [
      ['Đối tượng', 'Một chi tiết', 'Nhóm chi tiết lắp với nhau'],
      ['Kích thước', 'Đủ để chế tạo', 'Kích thước chung, kích thước lắp'],
      ['Nội dung riêng', 'Yêu cầu kĩ thuật', 'Bảng kê'],
      ['Công dụng', 'Chế tạo, kiểm tra chi tiết', 'Lắp đặt, vận hành, kiểm tra sản phẩm'],
    ] },
    example: { problem: 'Đọc bản vẽ lắp bộ giá đỡ: tấm đỡ (1), giá đỡ (2), vít M10 × 30 (4), trục (1), đai ốc M22 (1), con lăn (1). Có bao nhiêu loại và bao nhiêu chi tiết?', steps: [
      'Đếm số dòng của bảng kê: 6 loại.', 'Cộng số lượng: 1 + 2 + 4 + 1 + 1 + 1 = 10.', 'Vít ghép giá đỡ với tấm đỡ; đai ốc giữ trục trên giá đỡ; con lăn quay trên trục.',
    ], answer: '6 loại, 10 chi tiết.' },
    mistakes: ['Tìm bảng kê trên bản vẽ chi tiết.', 'Dùng bản vẽ lắp để chế tạo chi tiết.'],
  },
  15: {
    sections: [
      { title: 'I. Khái niệm chung', points: [
        'Bản vẽ xây dựng mô tả các công trình như nhà ở, nhà công nghiệp, cầu đường, bến cảng.',
        'Ba giai đoạn thiết kế, ba loại bản vẽ: thiết kế phương án, thiết kế kĩ thuật, kĩ thuật thi công.',
      ] },
      { title: 'II. Các hình biểu diễn ngôi nhà', points: [
        'Mặt bằng: hình cắt bằng, mặt phẳng cắt nằm ngang qua cửa sổ, cách sàn khoảng 1,5 m.',
        'Mặt đứng: hình chiếu vuông góc lên mặt phẳng thẳng đứng, thể hiện hình dáng bên ngoài.',
        'Mặt cắt: hình cắt bằng mặt phẳng thẳng đứng, thể hiện kết cấu và kích thước theo chiều cao.',
      ] },
      { title: 'III. Đọc và lập bản vẽ', points: [
        'Đọc: mặt đứng, rồi mặt bằng các tầng, rồi hình cắt theo vị trí ghi trên mặt bằng tầng một.',
        'Lập mặt bằng: vẽ hệ thống trục; vẽ tường, cột, vách ngăn; vẽ cầu thang, cửa, thiết bị; ghi kích thước.',
      ] },
    ],
    table: { caption: 'Cần thông tin gì, đọc hình nào', head: ['Thông tin', 'Hình cần đọc'], rows: [
      ['Số phòng, vị trí cửa, diện tích phòng', 'Mặt bằng'],
      ['Hình dáng, ban công, mái nhìn từ ngoài', 'Mặt đứng'],
      ['Chiều cao tầng, cầu thang, móng', 'Mặt cắt'],
    ] },
    example: { problem: 'Phòng khách ghi kích thước 4800 × 4200. Tính diện tích.', steps: ['Đơn vị trên bản vẽ là milimét: 4,8 m × 4,2 m.', '4,8 × 4,2 = 20,16.'], answer: 'Khoảng 20,2 m².' },
    mistakes: ['Gọi mặt bằng là hình chiếu bằng: thực chất là hình cắt bằng.', 'Đọc số 4800 thành 4800 cm.'],
  },
  16: {
    sections: [
      { title: 'I. Khái quát', points: [
        'Dùng phần mềm CAD để lập bản vẽ. Ưu điểm: chính xác, nhanh; dễ sửa chữa, bổ sung, lưu trữ.',
        'Năm bước: khởi động phần mềm; tạo bản vẽ mới; thiết lập thông số; phân tích và vẽ; kết xuất bản vẽ.',
      ] },
      { title: 'II. Giao diện AutoCAD', points: ['Thực đơn: hàng chữ trên cùng.', 'Thanh công cụ: ngay dưới thực đơn.', 'Vùng đồ họa: vùng lớn nhất ở giữa.', 'Dòng lệnh: dưới vùng đồ họa, nơi nhập lệnh và dữ liệu.'] },
    ],
    table: { caption: 'Chức năng và lệnh hay dùng', head: ['Tên', 'Công dụng'], rows: [
      ['Lăn bánh xe chuột', 'Thu, phóng màn hình'],
      ['F3 (OSNAP)', 'Bật, tắt bắt điểm tự động'],
      ['F8 (Ortho)', 'Bật, tắt vẽ theo phương Ox, Oy'],
      ['Line, Rectangle, Circle', 'Vẽ đoạn thẳng, hình chữ nhật, đường tròn'],
      ['Chamfer, Fillet', 'Vát góc, bo tròn góc'],
    ] },
    example: { problem: 'Nêu cách vẽ tấm chữ nhật 80 × 50 có lỗ tròn Ø20 ở chính giữa.', steps: [
      'Dùng Rectangle vẽ hình chữ nhật 80 × 50.',
      'Bật bắt điểm (F3), kẻ đường chéo bằng Line để tìm tâm.',
      'Dùng Circle, chọn tâm, nhập bán kính 10.',
      'Xóa đường chéo, đặt nét, ghi kích thước rồi kết xuất.',
    ], answer: 'Bán kính nhập là 10 vì đường kính lỗ bằng 20.' },
    mistakes: ['Nhập nhầm đường kính vào ô bán kính.', 'Nghĩ dùng CAD thì không cần theo tiêu chuẩn bản vẽ.'],
  },
  17: {
    sections: [
      { title: '1. Hoạt động thiết kế kĩ thuật', points: [
        'Là hoạt động phát hiện và giải quyết vấn đề, nhu cầu thực tiễn trên cơ sở toán học, khoa học tự nhiên và công nghệ hiện có.',
        'Kết quả là giải pháp, sản phẩm công nghệ.',
        'Gồm: xác định vấn đề; đề xuất, lựa chọn, hiện thực hóa giải pháp; thử nghiệm, đánh giá, điều chỉnh.',
      ] },
      { title: '2. Vai trò', points: ['Phát triển sản phẩm: tạo sản phẩm mới hoặc cải tiến sản phẩm đã có.', 'Phát triển công nghệ: công nghệ liên tục được cải tiến.'] },
      { title: '3. Nghề thiết kế', points: ['Cần hiểu biết toán, khoa học, công nghệ, nghệ thuật; tư duy không gian, sáng tạo, thẩm mĩ; thành thạo phần mềm.'] },
    ],
    table: { caption: 'Một số nghề thiết kế', head: ['Nghề', 'Đối tượng thiết kế'], rows: [
      ['Kiến trúc sư xây dựng', 'Tòa nhà ở, thương mại, công nghiệp'],
      ['Kiến trúc sư cảnh quan', 'Công viên, không gian mở'],
      ['Nhà thiết kế, trang trí nội thất', 'Không gian bên trong'],
      ['Nhà thiết kế sản phẩm', 'Đồ dùng, thiết bị'],
      ['Nhà thiết kế thời trang', 'Quần áo, giày dép, phụ kiện'],
    ] },
    example: { problem: 'Bút chì có gắn tẩy: phân tích hoạt động thiết kế.', steps: ['Vấn đề: hay thất lạc tẩy, phải mang hai đồ vật.', 'Giải pháp: gắn tẩy vào đuôi bút.', 'Thử nghiệm: kiểm tra tẩy có chắc, bút có cân, dễ dùng.'], answer: 'Đây là cải tiến sản phẩm đã có, không phải sản phẩm hoàn toàn mới.' },
    mistakes: ['Bắt tay làm sản phẩm khi chưa rõ vấn đề.', 'Nghĩ thiết kế chỉ là vẽ cho đẹp.'],
  },
  18: {
    sections: [
      { title: 'Bảy bước của quy trình', points: [
        'Bước 1, xác định vấn đề: vấn đề là gì, ai gặp, vì sao cần giải quyết.',
        'Bước 2, tìm hiểu tổng quan: nghiên cứu kiến thức, giải pháp đã có.',
        'Bước 3, xác định yêu cầu: chức năng, kích thước, tài chính, an toàn, môi trường, thẩm mĩ.',
        'Bước 4, đề xuất, đánh giá, lựa chọn giải pháp: nhiều phương án rồi chọn phương án tốt nhất.',
        'Bước 5, xây dựng nguyên mẫu: làm nhanh, ít tốn kém.',
        'Bước 6, kiểm chứng giải pháp: thử nguyên mẫu theo yêu cầu.',
        'Bước 7, lập hồ sơ kĩ thuật: đủ thông tin để sản xuất.',
      ] },
      { title: 'Tính lặp lại', points: ['Nếu kiểm chứng không đạt, điều chỉnh và làm lại bước 4, 5 cho tới khi đạt.', 'Bước 4 quyết định nhiều nhất đến tính sáng tạo.'] },
    ],
    table: { caption: 'Yêu cầu mẫu cho giàn phơi che mưa', head: ['Yếu tố', 'Yêu cầu đo được'], rows: [
      ['Chức năng', 'Che kín quần áo trong vòng 1 phút khi có mưa'],
      ['Kích thước', 'Vừa ban công 2 m × 1 m'],
      ['Chịu tải', 'Treo được 15 kg'],
      ['Tài chính', 'Chi phí không quá mức nhóm đề ra'],
    ] },
    example: { problem: 'Nguyên mẫu giàn phơi treo được 15 kg nhưng che mất 3 phút, yêu cầu là 1 phút. Xử lí thế nào?', steps: ['Đối chiếu: tải trọng đạt, thời gian không đạt.', 'Tìm nguyên nhân: mô tơ yếu hoặc cảm biến phản ứng chậm.', 'Quay lại bước 4, 5: đổi mô tơ, chỉnh cảm biến.', 'Kiểm chứng lại.'], answer: 'Chưa lập hồ sơ kĩ thuật; điều chỉnh rồi thử lại.' },
    mistakes: ['Viết yêu cầu chung chung như "bền, đẹp" nên không kiểm chứng được.', 'Hạ yêu cầu cho khớp với nguyên mẫu.'],
  },
  19: {
    sections: [
      { title: 'I. Yếu tố về sản phẩm', points: [
        'Thẩm mĩ: đường nét, hình khối, màu sắc, sự tương phản, kết cấu bề mặt.',
        'Nhân trắc: phù hợp hình thể, khả năng vận động của người dùng.',
        'An toàn: điện, nhiệt, cháy nổ, góc cạnh, màu cảnh báo.',
        'Năng lượng: tiết kiệm, ưu tiên năng lượng tái tạo.',
        'Vòng đời sản phẩm: giới thiệu, phát triển, bão hòa, suy giảm.',
        'Phát triển bền vững: giảm tác động môi trường, dùng vật liệu tái chế.',
      ] },
      { title: 'II. Yếu tố về nguồn lực', points: ['Tài chính: chi phí con người, máy móc, vật liệu, năng lượng.', 'Công nghệ: công nghệ sẵn có quyết định thiết kế khả thi hay không.'] },
    ],
    table: { caption: 'Phân tích ghế học sinh', head: ['Yếu tố', 'Thể hiện trên ghế'], rows: [
      ['Nhân trắc', 'Chiều cao mặt ghế hợp chiều dài cẳng chân'],
      ['An toàn', 'Bo góc, chân ghế không trượt'],
      ['Thẩm mĩ', 'Màu sắc hài hòa với lớp học'],
      ['Tài chính', 'Vật liệu bền với chi phí hợp lí'],
      ['Bền vững', 'Dễ sửa, dùng vật liệu tái chế được'],
    ] },
    example: { problem: 'Bàn cao, ghế cao khiến chân không chạm đất. Phân tích và đề xuất.', steps: ['Yếu tố vi phạm: nhân trắc.', 'Hậu quả: mỏi chân, sai tư thế.', 'Đề xuất: hạ bàn ghế, thêm thanh gác chân hoặc làm ghế chỉnh độ cao.'], answer: 'Điều chỉnh kích thước theo cơ thể người dùng.' },
    mistakes: ['Xếp tài chính, công nghệ vào yếu tố về sản phẩm.', 'Hiểu vòng đời sản phẩm chỉ là thời gian dùng đến khi hỏng.'],
  },
  20: {
    sections: [
      { title: 'I. Các nguyên tắc tối ưu', points: [
        'Lặp đi lặp lại: thực hiện đúng trình tự, lặp để điều chỉnh, cải tiến, kiểm soát chất lượng.',
        'Đơn giản hóa: luôn hỏi có giải pháp nào đơn giản hơn không.',
        'Giải pháp tối ưu: tốt nhất trong các ràng buộc về thời gian, chi phí, công nghệ, môi trường, nhu cầu người dùng.',
        'Tối thiểu tài chính: chất lượng bảo đảm với chi phí tối thiểu.',
      ] },
      { title: 'II. Các nguyên tắc phát triển bền vững', points: [
        'Tiết kiệm tài nguyên: ít vật liệu, năng lượng nhất mà vẫn đủ bền.',
        'Bảo vệ môi trường: ưu tiên vật liệu tái tạo, tái chế được; giảm phát thải.',
      ] },
    ],
    table: { caption: 'Nhận diện nguyên tắc', head: ['Biểu hiện', 'Nguyên tắc'], rows: [
      ['Bỏ chi tiết thừa mà vẫn đủ công năng', 'Đơn giản hóa'],
      ['Thử, sửa rồi thử lại nhiều lần', 'Lặp đi lặp lại'],
      ['Dùng bu lông tiêu chuẩn có sẵn thay vì chế tạo riêng', 'Tối thiểu tài chính'],
      ['Thay túi ni lông bằng túi giấy', 'Bảo vệ môi trường'],
    ] },
    example: { problem: 'Ba mẫu kệ sách đều chịu được 20 kg: A 90 nghìn đồng, gỗ ép; B 150 nghìn đồng, gỗ tái chế; C 85 nghìn đồng, nhựa dùng một thời gian ngắn. Chọn thế nào?', steps: ['Cả ba đạt yêu cầu tải trọng.', 'Chi phí: C thấp nhất, A gần bằng, B cao nhất.', 'Môi trường, độ bền: B tốt nhất, C kém nhất.', 'Xét mức chi tối đa của người dùng.'], answer: 'Ngân sách hạn chế thì A là phương án cân bằng; ưu tiên bền vững và đủ tiền thì chọn B. Cần nêu rõ ràng buộc.' },
    mistakes: ['Hiểu tối thiểu tài chính là chọn đồ rẻ nhất.', 'Hiểu đơn giản hóa là cắt bớt cả chức năng cần thiết.'],
  },
  21: {
    sections: [
      { title: 'I. Năm phương pháp, kĩ thuật', points: [
        'Động não: nêu thật nhiều ý tưởng, đánh giá sau; dùng ở mọi bước.',
        'Sơ đồ tư duy: hệ thống hóa ý tưởng; dùng khi xác định vấn đề, tìm hiểu tổng quan, xác định yêu cầu.',
        'Điều tra: phiếu hỏi, phỏng vấn; dùng khi xác định vấn đề, kiểm chứng giải pháp.',
        'Kĩ thuật đặt câu hỏi: hệ thống câu hỏi có mục đích, trình tự.',
        'SCAMPER: đặt câu hỏi theo bảy phương diện để cải tiến sản phẩm.',
      ] },
      { title: 'II. Phương tiện hỗ trợ', points: ['Thiết bị điện tử, phần mềm: máy tính, phần mềm thiết kế, máy in, máy ảnh, điện thoại.', 'Dụng cụ, thiết bị đo và gia công vật liệu; máy in 3D để làm nguyên mẫu.'] },
    ],
    table: { caption: 'SCAMPER với chiếc cặp sách', head: ['Phương diện', 'Câu hỏi gợi ý'], rows: [
      ['S – Thay thế', 'Thay vải bằng vật liệu tái chế được không?'],
      ['C – Kết hợp', 'Kết hợp cặp với áo mưa được không?'],
      ['A – Thích nghi', 'Học được gì từ ba lô leo núi?'],
      ['M – Điều chỉnh', 'Làm quai to hơn để đỡ đau vai?'],
      ['P – Dùng vào việc khác', 'Mặt cặp dùng làm bàn viết được không?'],
      ['E – Loại bỏ', 'Bỏ ngăn nào không cần?'],
      ['R – Đảo ngược, sắp xếp lại', 'Đưa ngăn nặng sát lưng được không?'],
    ] },
    example: { problem: 'Thiết kế dụng cụ cảnh báo ngồi sai tư thế. Chọn phương pháp cho hai bước đầu.', steps: ['Xác định vấn đề: điều tra bằng phiếu hỏi, quan sát lớp học.', 'Tìm hiểu tổng quan: đặt câu hỏi, đọc tài liệu (mắt cách vở 25 – 30 cm), xem sản phẩm đã có.', 'Dùng sơ đồ tư duy tổng hợp thông tin.'], answer: 'Rút ra yêu cầu: gọn nhẹ, tự cảnh báo khi mắt quá gần vở.' },
    mistakes: ['Phê phán ý tưởng ngay khi đang động não.', 'Chọn phần mềm phức tạp khi chỉ cần phác thảo tay.'],
  },
  22: {
    sections: [
      { title: '1. Tiến trình dự án thiết bị lọc nước', points: [
        'Nghiên cứu nguồn nước, phương pháp lọc, giới hạn cho phép của nước sinh hoạt.',
        'Đề xuất tiêu chí: kích thước, vật liệu, công suất lọc, chất lượng nước.',
        'Đề xuất, đánh giá, lựa chọn giải pháp.',
        'Làm mẫu, thử nghiệm, hoàn thiện.',
        'Báo cáo và giới thiệu sản phẩm.',
      ] },
      { title: '2. Đánh giá dự án', points: [
        'Quá trình: tiến độ, hợp tác, chủ động, sáng tạo, sự tiến bộ.',
        'Sản phẩm: mức độ đáp ứng yêu cầu, tính mới, độ bền, kinh tế, thẩm mĩ.',
      ] },
    ],
    table: { caption: 'Vật liệu lọc và tác dụng', head: ['Vật liệu', 'Tác dụng chính'], rows: [
      ['Bông, vải', 'Giữ cặn, giữ các lớp lọc không trôi'],
      ['Sỏi, cát', 'Giữ cặn to rồi đến cặn nhỏ'],
      ['Than hoạt tính', 'Hấp phụ mùi, màu, một số chất hòa tan'],
      ['Màng lọc RO', 'Giữ tạp chất rất nhỏ, chi phí cao hơn'],
    ] },
    example: { problem: 'Mẫu lọc được 6 lít trong 45 phút, yêu cầu 10 lít mỗi giờ. Đạt chưa?', steps: ['Đổi về lít mỗi giờ: 6 × 60 : 45 = 8.', 'So sánh: 8 < 10.', 'Hướng xử lí: tăng tiết diện bình lọc hoặc giảm bề dày lớp cát, rồi đo lại cả lưu lượng và chất lượng nước.'], answer: 'Chưa đạt, cần điều chỉnh và kiểm chứng lại.' },
    mistakes: ['Uống thử nước lọc từ mô hình: chỉ đo bằng dụng cụ, không uống.', 'Kết luận nước sạch chỉ vì nước trong.'],
  },
}

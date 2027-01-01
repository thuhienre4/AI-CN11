// Courses and lessons of grades 6 to 9 in the order of the Kết nối tri thức books. Grade 9 has the career part and three
// modules, of which a school teaches one (see utils/modules.js); lessons are numbered on through all of them because the
// app finds a lesson's notes and questions by its number.
// A lesson is [title, what the student will be able to do, ...three things to remember].
const BOOKS = {
  6: { path: 'Công nghệ 6', about: 'Nhà ở, thực phẩm, trang phục và đồ dùng điện trong gia đình.', source: 'Công nghệ 6 - Kết nối tri thức', chapters: [
    ['Chương I. Nhà ở', 'Các kiểu nhà, cách xây dựng và ngôi nhà thông minh.', [
      ['Khái quát về nhà ở', 'Nêu được vai trò, đặc điểm chung của nhà ở và nhận ra một số kiểu nhà ở Việt Nam.', 'Nhà ở bảo vệ con người và là nơi sinh hoạt của gia đình.', 'Các phần chính: móng, khung, tường, sàn, mái, cửa.', 'Mỗi vùng có kiểu nhà riêng: nhà sàn, nhà nổi, chung cư, nhà ba gian.'],
      ['Xây dựng nhà ở', 'Kể được vật liệu làm nhà và mô tả các bước xây dựng.', 'Vật liệu tự nhiên: gỗ, tre, đá. Vật liệu nhân tạo: gạch, xi măng, thép, kính.', 'Ba bước: chuẩn bị, thi công, hoàn thiện.', 'Công trường phải có bảo hộ, biển báo, rào chắn.'],
      ['Ngôi nhà thông minh', 'Nhận ra các hệ thống và đặc điểm của ngôi nhà thông minh.', 'Thiết bị tự động hoặc điều khiển từ xa.', 'Hoạt động: nhận lệnh, xử lí, chấp hành.', 'Tiện ích, an toàn và tiết kiệm năng lượng.'],
    ]],
    ['Chương II. Bảo quản và chế biến thực phẩm', 'Dinh dưỡng, cách giữ thực phẩm và lên thực đơn.', [
      ['Thực phẩm và dinh dưỡng', 'Nhận biết các nhóm thực phẩm và ăn uống khoa học.', 'Bốn nhóm: tinh bột và đường, đạm, béo, vitamin và khoáng.', 'Bữa ăn hợp lí có đủ các nhóm.', 'Ăn đúng bữa, uống đủ nước.'],
      ['Phương pháp bảo quản và chế biến thực phẩm', 'Chọn được cách bảo quản, chế biến phù hợp và an toàn.', 'Bảo quản: làm lạnh, đông lạnh, phơi, sấy, ướp muối.', 'Chế biến có dùng nhiệt hoặc không dùng nhiệt.', 'Để riêng đồ sống và đồ chín.'],
      ['Dự án: Bữa ăn kết nối yêu thương', 'Xây dựng được thực đơn và tính chi phí cho bữa ăn gia đình.', 'Tìm hiểu người ăn trước khi chọn món.', 'Thực đơn đủ nhóm chất.', 'Lập danh sách và tính tiền trước khi đi chợ.'],
    ]],
    ['Chương III. Trang phục và thời trang', 'Chọn, dùng, giữ gìn trang phục.', [
      ['Trang phục trong đời sống', 'Nêu được vai trò, cách phân loại trang phục và đặc điểm các loại vải.', 'Trang phục gồm quần áo và vật dụng đi kèm.', 'Vải sợi thiên nhiên mát, dễ nhàu.', 'Vải sợi hóa học bền, sợi pha kết hợp nhiều ưu điểm.'],
      ['Sử dụng và bảo quản trang phục', 'Chọn được trang phục hợp vóc dáng, hoàn cảnh và bảo quản đúng cách.', 'Sọc dọc, màu tối tạo cảm giác cao, thon.', 'Bảo quản: làm sạch, làm khô, làm phẳng, cất giữ.', 'Đọc nhãn trước khi giặt, là.'],
      ['Thời trang', 'Nhận ra một số phong cách và mặc đẹp có trách nhiệm.', 'Thời trang thay đổi theo thời gian.', 'Bốn phong cách: cổ điển, dân gian, thể thao, lãng mạn.', 'Mua ít, dùng lâu để giảm rác thải.'],
    ]],
    ['Chương IV. Đồ dùng điện trong gia đình', 'Đèn, nồi cơm, bếp và cách dùng điện tiết kiệm.', [
      ['Khái quát về đồ dùng điện trong gia đình', 'Đọc được thông số và dùng đồ điện an toàn.', 'Điện áp định mức (V) và công suất định mức (W).', 'Chọn công suất vừa nhu cầu.', 'Rút phích khi vệ sinh, không dùng tay ướt.'],
      ['Đèn điện', 'So sánh được đèn sợi đốt, huỳnh quang, LED và chọn đèn phù hợp.', 'Đèn LED tiết kiệm điện nhất.', 'Đèn sợi đốt tỏa nhiều nhiệt.', 'So sánh độ sáng bằng lumen.'],
      ['Nồi cơm điện', 'Mô tả được cấu tạo, nguyên lí và dùng nồi cơm điện đúng cách.', 'Mâm nhiệt làm chín cơm.', 'Cạn nước thì chuyển sang giữ ấm.', 'Lau khô đáy nồi trước khi đặt vào.'],
      ['Bếp hồng ngoại', 'Mô tả được cấu tạo, nguyên lí và dùng bếp hồng ngoại an toàn.', 'Mâm nhiệt phát tia hồng ngoại làm nóng nồi.', 'Dùng được mọi nồi chịu nhiệt.', 'Mặt bếp còn nóng sau khi tắt.'],
      ['Dự án: An toàn và tiết kiệm điện năng trong gia đình', 'Khảo sát việc dùng điện ở nhà và đề xuất cách tiết kiệm.', 'Điện năng bằng công suất nhân thời gian.', 'Tìm đồ dùng tốn điện nhất trước.', 'So sánh hóa đơn trước và sau.'],
    ]],
  ] },
  7: { path: 'Công nghệ 7', about: 'Trồng trọt, lâm nghiệp, chăn nuôi và thủy sản.', source: 'Công nghệ 7 - Kết nối tri thức', chapters: [
    ['Chương I. Trồng trọt', 'Từ làm đất, gieo trồng đến thu hoạch.', [
      ['Giới thiệu về trồng trọt', 'Nêu được vai trò, các nhóm cây trồng và phương thức trồng trọt.', 'Trồng trọt cung cấp lương thực, thực phẩm, nguyên liệu.', 'Trồng ngoài tự nhiên hoặc trong nhà có mái che.', 'Công nghệ cao giúp chủ động và tiết kiệm.'],
      ['Làm đất trồng cây', 'Nêu được thành phần của đất và các bước làm đất, bón lót.', 'Đất có phần rắn, lỏng, khí.', 'Làm đất: cày, bừa, lên luống.', 'Bón lót trước khi trồng.'],
      ['Gieo trồng, chăm sóc và phòng trừ sâu, bệnh cho cây trồng', 'Trình bày được kĩ thuật gieo trồng, chăm sóc và phòng trừ sâu, bệnh.', 'Gieo đúng thời vụ, mật độ, độ sâu.', 'Phòng là chính.', 'Dùng thuốc theo "bốn đúng" và chờ hết thời gian cách li.'],
      ['Thu hoạch sản phẩm trồng trọt', 'Chọn được cách thu hoạch và bảo quản phù hợp.', 'Thu hoạch đúng lúc, nhanh, cẩn thận.', 'Các cách: hái, nhổ, đào, cắt.', 'Phơi, sấy khô hạt trước khi cất.'],
      ['Nhân giống vô tính cây trồng', 'Phân biệt được giâm, chiết, ghép và thực hiện giâm cành.', 'Cây con giống hệt cây mẹ.', 'Giâm cành, chiết cành, ghép, nuôi cấy mô.', 'Chọn cành bánh tẻ, giữ ẩm.'],
      ['Dự án trồng rau an toàn', 'Lập được kế hoạch, tính chi phí và trồng một loại rau an toàn.', 'Đất, nước, giống phải sạch.', 'Bắt sâu bằng tay, bón phân hữu cơ.', 'Ghi chép chi phí và sản lượng.'],
    ]],
    ['Chương II. Lâm nghiệp', 'Vai trò, các loại rừng và cách bảo vệ rừng.', [
      ['Giới thiệu về rừng', 'Nêu được vai trò và phân biệt các loại rừng.', 'Rừng giữ nước, chống xói mòn, điều hòa không khí.', 'Ba loại: phòng hộ, đặc dụng, sản xuất.', 'Mất rừng gây lũ quét, sạt lở.'],
      ['Trồng, chăm sóc và bảo vệ rừng', 'Mô tả được cách trồng, chăm sóc cây rừng và việc nên làm để bảo vệ rừng.', 'Trồng cây con có bầu vào mùa mưa.', 'Chăm sóc khoảng 3–4 năm đầu.', 'Không đốt lửa, không phá rừng.'],
    ]],
    ['Chương III. Chăn nuôi', 'Nuôi dưỡng, phòng bệnh và lập kế hoạch nuôi.', [
      ['Giới thiệu về chăn nuôi', 'Nêu được vai trò, các loại vật nuôi và phương thức chăn nuôi.', 'Vật nuôi gồm gia súc và gia cầm.', 'Chăn nuôi nông hộ và trang trại.', 'Xử lí chất thải để bảo vệ môi trường.'],
      ['Nuôi dưỡng và chăm sóc vật nuôi', 'Trình bày được cách chăm sóc vật nuôi non, đực giống và cái sinh sản.', 'Vật nuôi non cần ấm và sữa đầu.', 'Đực giống cần vận động, không quá béo.', 'Con mẹ nuôi con cần nhiều nước, đạm.'],
      ['Phòng và trị bệnh cho vật nuôi', 'Nêu được nguyên nhân gây bệnh và biện pháp phòng, trị.', 'Phòng bệnh hơn chữa bệnh.', 'Tiêm vắc xin khi vật nuôi khỏe.', 'Có dịch: cách li, báo thú y, không bán.'],
      ['Chăn nuôi gà thịt trong nông hộ', 'Trình bày được kĩ thuật nuôi gà thịt.', 'Úm gà con trong quây có đèn sưởi.', 'Nhìn đàn gà để chỉnh nhiệt độ.', 'Ba sạch: ăn, ở, uống.'],
      ['Thực hành: Lập kế hoạch nuôi vật nuôi trong gia đình', 'Lập được kế hoạch và tính chi phí nuôi một vật nuôi.', 'Chọn vật nuôi hợp điều kiện gia đình.', 'Tính chi phí ban đầu và hằng tháng.', 'Nuôi là trách nhiệm lâu dài.'],
    ]],
    ['Chương IV. Thủy sản', 'Vai trò thủy sản, nuôi cá ao và cá cảnh.', [
      ['Giới thiệu về thủy sản', 'Nêu được vai trò của thủy sản và cách khai thác hợp lí.', 'Thủy sản giàu đạm, có giá trị xuất khẩu.', 'Không dùng điện, chất nổ, lưới mắt quá nhỏ.', 'Thả cá giống, giữ sạch nguồn nước.'],
      ['Nuôi cá ao', 'Trình bày được các bước nuôi cá ao và xử lí khi ao có dấu hiệu lạ.', 'Chuẩn bị ao: tháo cạn, vét bùn, bón vôi, lọc nước.', 'Cho ăn vừa đủ, theo dõi màu nước.', 'Cá nổi đầu buổi sáng là thiếu oxygen.'],
      ['Thực hành: Lập kế hoạch nuôi cá cảnh', 'Lập được kế hoạch và tính chi phí nuôi một bể cá cảnh.', 'Để nước máy 1–2 ngày trước khi thả cá.', 'Thay 1/4 đến 1/3 nước mỗi tuần.', 'Rút điện trước khi cho tay vào bể.'],
    ]],
  ] },
  8: { path: 'Công nghệ 8', about: 'Vẽ kĩ thuật, cơ khí, an toàn điện, mạch điện và thiết kế kĩ thuật.', source: 'Công nghệ 8 - Kết nối tri thức', chapters: [
    ['Chương I. Vẽ kĩ thuật', 'Tiêu chuẩn bản vẽ, hình chiếu và cách đọc bản vẽ.', [
      ['Một số tiêu chuẩn trình bày bản vẽ kĩ thuật', 'Mô tả được tiêu chuẩn về khổ giấy, tỉ lệ, nét vẽ và ghi kích thước.', 'Khổ giấy A0 đến A4.', 'Số ghi kích thước là số đo thật, tính bằng mm.', 'Mỗi loại nét có công dụng riêng.'],
      ['Hình chiếu vuông góc', 'Vẽ được hình chiếu vuông góc của khối và vật thể đơn giản.', 'Ba hình chiếu: đứng, bằng, cạnh.', 'Hình chiếu bằng ở dưới, hình chiếu cạnh ở bên phải hình chiếu đứng.', 'Cạnh khuất vẽ bằng nét đứt.'],
      ['Bản vẽ chi tiết', 'Đọc được bản vẽ chi tiết đơn giản.', 'Bốn nội dung: hình biểu diễn, kích thước, yêu cầu kĩ thuật, khung tên.', 'Đọc khung tên trước.', 'Dùng để chế tạo và kiểm tra chi tiết.'],
      ['Bản vẽ lắp', 'Đọc được bản vẽ lắp đơn giản.', 'Cho biết các chi tiết và cách chúng ghép với nhau.', 'Có bảng kê chi tiết.', 'Dùng khi lắp ráp, sử dụng, sửa chữa.'],
      ['Bản vẽ nhà', 'Đọc được bản vẽ nhà đơn giản.', 'Gồm mặt đứng, mặt bằng, mặt cắt.', 'Mặt bằng cho biết cách chia phòng.', 'Cửa, cầu thang vẽ bằng kí hiệu.'],
    ]],
    ['Chương II. Cơ khí', 'Vật liệu, truyền động, gia công bằng tay và nghề cơ khí.', [
      ['Vật liệu cơ khí', 'Nhận biết được một số vật liệu cơ khí thông dụng.', 'Kim loại đen: thép, gang. Kim loại màu: đồng, nhôm.', 'Phi kim: chất dẻo, cao su.', 'Chọn vật liệu theo tính chất và cách dùng.'],
      ['Truyền và biến đổi chuyển động', 'Trình bày được các cơ cấu truyền và biến đổi chuyển động, tính được tỉ số truyền.', 'Truyền động đai, xích, bánh răng.', 'Bánh nhỏ quay nhanh hơn bánh lớn.', 'Tay quay – con trượt đổi quay thành tịnh tiến.'],
      ['Gia công cơ khí bằng tay', 'Dùng được dụng cụ đo, vạch dấu, cưa, dũa an toàn.', 'Đo, vạch dấu trước khi cắt.', 'Kẹp chặt phôi trên ê tô.', 'Không thổi phoi, luôn đeo kính.'],
      ['Ngành nghề trong lĩnh vực cơ khí', 'Nêu được đặc điểm một số nghề cơ khí và yêu cầu.', 'Kĩ sư, kĩ thuật viên, thợ cơ khí.', 'Cần khéo tay, cẩn thận, hiểu bản vẽ.', 'Học ở trường nghề, cao đẳng, đại học.'],
      ['Dự án: Gia công chi tiết bằng dụng cụ cầm tay', 'Làm được một chi tiết đơn giản đúng kích thước.', 'Vẽ và lập quy trình trước.', 'Chừa lượng dư để dũa.', 'Kiểm tra bằng thước sau mỗi bước.'],
    ]],
    ['Chương III. An toàn điện', 'Tránh tai nạn điện và cách sơ cứu.', [
      ['Tai nạn điện', 'Nhận ra nguyên nhân gây tai nạn điện.', 'Chạm trực tiếp vào vật có điện.', 'Vi phạm khoảng cách an toàn với lưới cao áp.', 'Đến gần dây đứt rơi xuống đất.'],
      ['Biện pháp an toàn điện', 'Nêu và thực hiện được biện pháp an toàn khi dùng và sửa điện.', 'Ngắt điện trước khi sửa.', 'Dùng dụng cụ cách điện, nối đất.', 'Dùng thiết bị chống giật, aptomat phù hợp.'],
      ['Sơ cứu người bị tai nạn điện', 'Trình bày được các bước sơ cứu.', 'Ngắt nguồn điện trước tiên.', 'Tách nạn nhân bằng vật cách điện khô.', 'Gọi 115, hồi sức khi ngừng thở.'],
    ]],
    ['Chương IV. Kĩ thuật điện', 'Mạch điện, cảm biến và mạch điều khiển.', [
      ['Khái quát về mạch điện', 'Trình bày được cấu trúc mạch điện và vai trò từng phần.', 'Nguồn, đóng cắt và bảo vệ, tải, dây dẫn.', 'Mạch kín thì có dòng điện.', 'Dòng điện bằng công suất chia điện áp.'],
      ['Cảm biến và mô đun cảm biến', 'Phân loại và nêu được vai trò của mô đun cảm biến.', 'Cảm biến biến đại lượng cần đo thành tín hiệu điện.', 'Có cảm biến ánh sáng, nhiệt độ, độ ẩm, hồng ngoại.', 'Mô đun có mạch xử lí và rơ le.'],
      ['Mạch điện điều khiển sử dụng mô đun cảm biến', 'Lắp ráp được mạch điều khiển đơn giản dùng cảm biến.', 'Cảm biến đóng, cắt tải qua rơ le.', 'Chân COM, NO, NC phải nối đúng.', 'Chỉnh ngưỡng bằng biến trở.'],
      ['Ngành nghề trong lĩnh vực kĩ thuật điện', 'Nêu được đặc điểm một số nghề điện và yêu cầu.', 'Kĩ sư điện, kĩ thuật viên, thợ điện.', 'Tuân thủ an toàn là bắt buộc.', 'Điện mặt trời, xe điện cần thêm người.'],
    ]],
    ['Chương V. Thiết kế kĩ thuật', 'Các bước thiết kế và dự án tưới cây tự động.', [
      ['Giới thiệu về thiết kế kĩ thuật', 'Trình bày được mục đích, vai trò và nghề liên quan.', 'Tìm giải pháp cho một vấn đề.', 'Cải tiến sản phẩm và công nghệ.', 'Quan tâm vòng đời sản phẩm.'],
      ['Các bước cơ bản trong thiết kế kĩ thuật', 'Mô tả được các bước cơ bản của thiết kế kĩ thuật.', 'Xác định vấn đề và tiêu chí trước.', 'So sánh nhiều giải pháp.', 'Thử nghiệm, chưa đạt thì quay lại điều chỉnh.'],
      ['Dự án: Thiết kế hệ thống tưới cây tự động', 'Thiết kế và lắp được mô hình tưới cây tự động.', 'Cảm biến độ ẩm đất điều khiển máy bơm.', 'Chỉnh ngưỡng khô, ướt.', 'Để mạch điện xa nước.'],
    ]],
  ] },
  9: { path: 'Công nghệ 9', about: 'Định hướng nghề nghiệp và một trong ba mô đun: mạng điện, cây ăn quả, chế biến thực phẩm.', source: 'Công nghệ 9 - Kết nối tri thức', chapters: [
    ['Định hướng nghề nghiệp', 'Hiểu nghề, hiểu mình và chọn hướng đi sau lớp 9.', [
      ['Nghề nghiệp trong lĩnh vực kĩ thuật, công nghệ', 'Trình bày được nghề nghiệp là gì, tầm quan trọng và yêu cầu của nghề kĩ thuật.', 'Nghề nghiệp mang lại thu nhập và giá trị cho xã hội.', 'Chọn nghề hợp năng lực, sở thích.', 'Nam, nữ đều làm được nghề kĩ thuật.'],
      ['Cơ cấu hệ thống giáo dục quốc dân', 'Mô tả được hệ thống giáo dục và các hướng đi sau THCS.', 'Phân luồng sau THCS và sau THPT.', 'Sau lớp 9: THPT, giáo dục thường xuyên, học nghề.', 'Học nghề vẫn có thể học liên thông.'],
      ['Thị trường lao động kĩ thuật, công nghệ tại Việt Nam', 'Trình bày được thị trường lao động và cách tìm thông tin.', 'Cung, cầu ảnh hưởng tới việc làm và lương.', 'Đang cần lao động có tay nghề, kĩ năng số.', 'Kiểm tra tin tuyển dụng từ nhiều nguồn.'],
      ['Quy trình lựa chọn nghề nghiệp', 'Dùng được lí thuyết Holland, cây nghề nghiệp và ba bước chọn nghề.', 'Sáu nhóm Holland: R, I, A, S, E, C.', 'Rễ của cây nghề nghiệp là năng lực, sở thích, cá tính, giá trị.', 'Đánh giá bản thân, tìm hiểu thị trường, ra quyết định.'],
      ['Dự án: Tự đánh giá mức độ phù hợp của bản thân với một số ngành nghề trong lĩnh vực kĩ thuật, công nghệ', 'Tự đánh giá được mức phù hợp với nghề và lập kế hoạch rèn luyện.', 'So sánh yêu cầu của nghề với bản thân.', 'Mỗi nhận xét cần bằng chứng.', 'Kết thúc bằng kế hoạch rèn luyện.'],
    ]],
    ['Mô đun Lắp đặt mạng điện trong nhà', 'Thiết bị, đo điện, thiết kế, tính chi phí và lắp đặt.', [
      ['Thiết bị đóng cắt và lấy điện trong gia đình (mô đun, Bài 1)', 'Mô tả được công tắc, cầu dao, aptomat, ổ cắm và thông số của chúng.', 'Công tắc lắp trên dây pha.', 'Aptomat tự cắt khi quá tải, ngắn mạch.', 'Dòng định mức phải lớn hơn dòng làm việc.'],
      ['Dụng cụ đo điện cơ bản (mô đun, Bài 2)', 'Dùng được đồng hồ vạn năng, ampe kìm và đọc công tơ.', 'Chọn đúng đại lượng và thang đo trước khi đo.', 'Ampe kìm chỉ kẹp một dây.', 'Ngắt điện khi đo điện trở.'],
      ['Thiết kế mạng điện trong nhà (mô đun, Bài 3)', 'Vẽ được sơ đồ nguyên lí và sơ đồ lắp đặt đơn giản.', 'Sơ đồ nguyên lí cho biết cách nối.', 'Sơ đồ lắp đặt cho biết vị trí, đường dây.', 'Chia nhánh, mỗi nhánh một aptomat.'],
      ['Vật liệu, thiết bị và dụng cụ dùng cho lắp đặt mạng điện trong nhà (mô đun, Bài 4)', 'Lựa chọn được vật liệu, thiết bị, dụng cụ phù hợp.', 'Chọn tiết diện dây theo dòng điện.', 'Dụng cụ phải có tay cầm cách điện.', 'Không nối trực tiếp đồng với nhôm.'],
      ['Tính toán chi phí mạng điện trong nhà (mô đun, Bài 5)', 'Lập được bảng tính chi phí cho một mạng điện đơn giản.', 'Dựa vào sơ đồ lắp đặt để đếm vật tư.', 'Thành tiền bằng số lượng nhân đơn giá.', 'Không tiết kiệm ở dây và aptomat.'],
      ['Thực hành: Lắp đặt mạng điện trong nhà (mô đun, Bài 6)', 'Lắp được mạng điện đơn giản đúng sơ đồ, an toàn.', 'Ngắt điện trong suốt lúc lắp.', 'Vạch dấu, khoan, nối dây, gắn thiết bị, đi dây, kiểm tra.', 'Chỉ đóng điện thử khi đã kiểm tra.'],
      ['Một số ngành nghề liên quan đến lắp đặt mạng điện trong nhà (mô đun, Bài 7)', 'Trình bày được đặc điểm, yêu cầu của nghề điện và tự đánh giá sự phù hợp.', 'Thợ điện, kĩ thuật viên, kĩ sư điện.', 'Cần cẩn thận, sức khỏe tốt, phân biệt được màu.', 'Có nhiều con đường học nghề điện.'],
    ]],
    ['Mô đun Trồng cây ăn quả', 'Nhân giống, trồng và chăm sóc các cây ăn quả phổ biến.', [
      ['Giới thiệu chung về cây ăn quả (mô đun, Bài 1)', 'Trình bày được vai trò, đặc điểm thực vật và yêu cầu ngoại cảnh của cây ăn quả.', 'Cây ăn quả cho dinh dưỡng, thu nhập và cảnh quan.', 'Đa số ưa sáng, cần đủ ẩm, không chịu úng.', 'Chọn cây theo khí hậu và đất của vùng.'],
      ['Nhân giống vô tính cây ăn quả (mô đun, Bài 2)', 'Phân biệt và thực hiện được giâm cành, chiết cành, ghép.', 'Cây con giữ đặc tính của cây mẹ.', 'Chọn cành bánh tẻ, khỏe, không sâu bệnh.', 'Ghép: gốc cho bộ rễ, cành ghép cho quả.'],
      ['Kĩ thuật trồng và chăm sóc cây ăn quả có múi (mô đun, Bài 3)', 'Trình bày được kĩ thuật trồng, chăm sóc cam, chanh, bưởi.', 'Đất thoát nước, pH khoảng 5,5–6,5.', 'Bón thúc ba thời kì, rải theo mép tán.', 'Diệt rầy chổng cánh để ngừa bệnh vàng lá.'],
      ['Kĩ thuật trồng và chăm sóc cây nhãn (mô đun, Bài 4)', 'Trình bày được kĩ thuật trồng, chăm sóc cây nhãn.', 'Cần mùa đông lạnh, khô để ra hoa.', 'Tỉa cành sau thu hoạch để nuôi lộc thu.', 'Tỉa bớt quả cho quả to.'],
      ['Kĩ thuật trồng và chăm sóc cây xoài (mô đun, Bài 5)', 'Trình bày được kĩ thuật trồng, chăm sóc cây xoài.', 'Cần khô ráo khi ra hoa.', 'Tỉa quả rồi bọc quả.', 'Hái chừa cuống để nhựa không chảy lên vỏ.'],
      ['Kĩ thuật trồng và chăm sóc cây sầu riêng (mô đun, Bài 6)', 'Trình bày được kĩ thuật trồng, chăm sóc cây sầu riêng.', 'Ưa nóng ẩm, sợ rét và úng.', 'Thụ phấn bổ sung vào buổi tối.', 'Giữ quả trên cành to, buộc cành.'],
      ['Kĩ thuật trồng và chăm sóc cây chuối (mô đun, Bài 7)', 'Trình bày được kĩ thuật trồng, chăm sóc cây chuối.', 'Thân giả là bẹ lá, thân thật là củ.', 'Mỗi gốc giữ một, hai chồi.', 'Cắt bắp, bọc buồng khi đã ra hết nải.'],
    ]],
    ['Mô đun Chế biến thực phẩm', 'Dinh dưỡng, an toàn bếp, tính chi phí và nấu ăn.', [
      ['Thành phần dinh dưỡng trong thực phẩm (mô đun, Bài 1)', 'Nêu được vai trò, nguồn cung cấp các chất dinh dưỡng và tính được năng lượng.', 'Chất đạm, chất béo, chất bột đường cho năng lượng.', 'Vitamin, khoáng cần ít nhưng không thể thiếu.', '1 g chất béo khoảng 9 kcal; đạm, đường khoảng 4 kcal.'],
      ['Lựa chọn và bảo quản thực phẩm (mô đun, Bài 2)', 'Chọn được thực phẩm tươi và bảo quản đúng cách.', 'Nhận biết đồ tươi bằng màu, mùi, độ đàn hồi.', 'Để riêng đồ sống, đồ chín.', 'Không cấp đông lại thịt đã rã đông.'],
      ['Một số ngành nghề liên quan đến chế biến thực phẩm (mô đun, Bài 3)', 'Trình bày được đặc điểm, yêu cầu của nghề và tự đánh giá sự phù hợp.', 'Đầu bếp, thợ bánh, kĩ sư, kĩ thuật viên kiểm nghiệm.', 'Cần sạch sẽ, cẩn thận, có sức khỏe.', 'Học trung cấp, cao đẳng hoặc đại học.'],
      ['An toàn lao động và an toàn vệ sinh thực phẩm (mô đun, Bài 4)', 'Nêu và thực hiện được biện pháp an toàn khi nấu ăn.', 'Phòng bỏng, đứt tay, cháy nổ, điện giật.', 'Hai bộ dao thớt cho đồ sống và đồ chín.', 'Mùi gas: khóa van, mở cửa, không bật điện.'],
      ['Dự án: Tính toán chi phí bữa ăn theo thực đơn (mô đun, Bài 5)', 'Lập được thực đơn và tính chi phí bữa ăn.', 'Tìm hiểu người ăn trước.', 'Chi phí bằng khối lượng nhân đơn giá.', 'Đổi món để vừa tiền mà vẫn đủ chất.'],
      ['Chế biến thực phẩm có sử dụng nhiệt (mô đun, Bài 6)', 'Chế biến được món đơn giản có dùng nhiệt, đúng quy trình và an toàn.', 'Chín trong nước, bằng hơi nước, chất béo hoặc nướng.', 'Quy trình: sơ chế, chế biến, trình bày.', 'Cho rau vào khi nước đã sôi.'],
      ['Chế biến thực phẩm không sử dụng nhiệt (mô đun, Bài 7)', 'Chế biến được món trộn, món muối chua đúng yêu cầu.', 'Trộn dầu giấm, trộn hỗn hợp, muối chua.', 'Rửa kĩ vì không có bước diệt khuẩn bằng nhiệt.', 'Chỉ trộn ngay trước khi ăn.'],
    ]],
  ] },
}

export const THCS_GRADES = Object.keys(BOOKS).map(Number)

export const thcsPaths = THCS_GRADES.map((grade) => {
  const { path, about, source, chapters } = BOOKS[grade]
  let number = 0
  const shared = { grade_level: grade, grade_label: `Khối ${grade}`, source_name: source }
  const courses = []
  const lessons = []
  chapters.forEach(([title, description, rows], chapter) => {
    const courseId = grade * 100 + chapter + 1
    courses.push({ ...shared, id: courseId, source_course_id: chapter + 1, title, short_title: title, description, thumbnail_url: null })
    rows.forEach(([name, goal, ...points], index) => {
      number += 1
      lessons.push({ ...shared, id: courseId * 100 + index + 1, course_id: courseId, source_course_id: chapter + 1, title: `Bài ${number}. ${name}`, description: goal, content: [goal, ...points].join(' '), key_points: points, order: index + 1 })
    })
  })
  return { grade_level: grade, grade_label: `Khối ${grade}`, title: path, description: about, first_course_id: courses[0].id, courses, lessons }
})

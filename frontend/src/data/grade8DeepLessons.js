// In-depth notes for the 20 grade 8 lessons, keyed by lesson number (Kết nối tri thức order).
// Drafted with AI assistance; a teacher should review them.
import { deep } from './deepLesson'

export const grade8DeepLessons = {
  1: deep([
    ['I. Khổ giấy', 'Có 5 khổ chính: A0, A1, A2, A3, A4. A4 có kích thước 210 × 297 mm.', 'Gấp đôi khổ lớn theo cạnh dài thì được khổ nhỏ liền sau: A3 gấp đôi thành A4.'],
    ['II. Nét vẽ', 'Nét liền đậm: đường bao thấy, cạnh thấy.', 'Nét liền mảnh: đường kích thước, đường gióng.', 'Nét đứt mảnh: đường bao khuất, cạnh khuất.', 'Nét gạch dài – chấm – mảnh: đường tâm, đường trục.'],
    ['III. Tỉ lệ', 'Là tỉ số giữa kích thước đo trên bản vẽ và kích thước thật.', 'Thu nhỏ 1:2, 1:5; nguyên hình 1:1; phóng to 2:1, 5:1.'],
    ['IV. Ghi kích thước', 'Đơn vị là mm, không ghi đơn vị trên bản vẽ.', 'Luôn ghi kích thước thật, không phụ thuộc tỉ lệ.', 'Đường tròn ghi Ø trước số đo; cung tròn ghi R.'],
  ], ['Chọn nét vẽ', ['Nét', 'Hình dạng', 'Dùng để vẽ'],
    ['Liền đậm', 'Nét liền, dày', 'Cạnh nhìn thấy'], ['Liền mảnh', 'Nét liền, mỏng', 'Đường kích thước, đường gióng'],
    ['Đứt mảnh', 'Các đoạn ngắn đều nhau', 'Cạnh bị che khuất'], ['Gạch dài – chấm – mảnh', 'Đoạn dài xen dấu chấm', 'Đường tâm, đường trục']],
  ['Một cái bàn dài 1200 mm được vẽ với tỉ lệ 1:10. Trên bản vẽ bàn dài bao nhiêu và phải ghi số mấy?', ['Chiều dài trên giấy: 1200 : 10 = 120 mm.', 'Số ghi trên bản vẽ là kích thước thật.'], 'Vẽ dài 120 mm nhưng ghi 1200.'],
  ['Ghi số đo trên giấy thay cho kích thước thật: người thợ sẽ làm sai cỡ.', 'Cho rằng tỉ lệ 2:1 là thu nhỏ: số đứng trước lớn hơn là phóng to.']),

  2: deep([
    ['I. Hình chiếu là gì', 'Chiếu ánh sáng vào vật, hình nhận được trên mặt phẳng là hình chiếu của vật.', 'Trong bản vẽ kĩ thuật dùng phép chiếu vuông góc: các tia chiếu song song với nhau và vuông góc với mặt phẳng.'],
    ['II. Ba hình chiếu', 'Hình chiếu đứng: nhìn từ trước.', 'Hình chiếu bằng: nhìn từ trên xuống, đặt dưới hình chiếu đứng.', 'Hình chiếu cạnh: nhìn từ trái, đặt bên phải hình chiếu đứng.'],
    ['III. Khối đa diện', 'Hình hộp chữ nhật, lăng trụ đều, chóp đều: bao bởi các mặt phẳng.', 'Mỗi hình chiếu cho biết hai trong ba kích thước dài, rộng, cao.'],
    ['IV. Khối tròn xoay', 'Hình trụ, hình nón, hình cầu: tạo ra khi quay một hình phẳng quanh một trục.', 'Hình cầu có ba hình chiếu đều là hình tròn bằng nhau.'],
  ], ['Hình chiếu của các khối (trục thẳng đứng)', ['Khối', 'Hình chiếu đứng', 'Hình chiếu bằng', 'Hình chiếu cạnh'],
    ['Hình trụ', 'Hình chữ nhật', 'Hình tròn', 'Hình chữ nhật bằng hình chiếu đứng'], ['Hình nón', 'Tam giác cân', 'Hình tròn có chấm tâm', 'Tam giác cân bằng hình chiếu đứng'],
    ['Hình cầu', 'Hình tròn', 'Hình tròn cùng cỡ', 'Hình tròn giống hai hình kia'], ['Hình hộp chữ nhật', 'Hình chữ nhật dài × cao', 'Hình chữ nhật dài × rộng', 'Hình chữ nhật rộng × cao']],
  ['Một khối có hình chiếu đứng và cạnh là hai tam giác cân bằng nhau, hình chiếu bằng là hình vuông có hai đường chéo. Đó là khối gì?', ['Nhìn từ trước và từ trái đều thấy tam giác: khối nhọn ở đỉnh.', 'Nhìn từ trên thấy hình vuông: đáy vuông.', 'Hai đường chéo là các cạnh bên.'], 'Hình chóp đều đáy vuông.'],
  ['Đặt hình chiếu bằng ở phía trên hình chiếu đứng: ở nước ta đặt phía dưới.', 'Bỏ quên cạnh khuất: phải vẽ bằng nét đứt.']),

  3: deep([
    ['I. Bản vẽ chi tiết', 'Dùng để chế tạo và kiểm tra một chi tiết máy.', 'Có 4 nội dung: hình biểu diễn, kích thước, yêu cầu kĩ thuật, khung tên.'],
    ['II. Trình tự đọc', '1. Khung tên: tên chi tiết, vật liệu, tỉ lệ.', '2. Hình biểu diễn: tên các hình chiếu, hình cắt.', '3. Kích thước: chung và từng phần.', '4. Yêu cầu kĩ thuật: gia công, xử lí bề mặt.', '5. Tổng hợp: hình dung chi tiết và công dụng.'],
    ['III. Hình cắt và ren', 'Hình cắt cho thấy bên trong vật; phần vật liệu bị cắt được kẻ gạch gạch.', 'Ren thấy được: đỉnh ren vẽ nét liền đậm, chân ren vẽ nét liền mảnh. Kí hiệu M10: ren hệ mét, đường kính 10 mm.'],
  ], ['Đọc bản vẽ một chiếc vòng đệm', ['Nội dung', 'Thông tin đọc được', 'Ý nghĩa'],
    ['Khung tên', 'Vòng đệm, thép, tỉ lệ 2:1', 'Biết tên, vật liệu, hình vẽ phóng to'], ['Hình biểu diễn', 'Hình cắt đứng, hình chiếu bằng', 'Biết hình dạng trong và ngoài'],
    ['Kích thước', 'Ø34, Ø18, dày 3', 'Biết cỡ để làm và để đo'], ['Yêu cầu kĩ thuật', 'Làm tù cạnh, mạ kẽm', 'Không đứt tay, chống gỉ']],
  ['Bản vẽ ghi ren M8. Có thể vặn vừa đai ốc ghi M10 không?', ['M8: đường kính ren 8 mm.', 'M10: đường kính ren 10 mm.', 'Hai đường kính khác nhau nên không ăn khớp.'], 'Không. Bu lông và đai ốc phải cùng kí hiệu ren.'],
  ['Đọc kích thước trước khi đọc khung tên nên nhầm tỉ lệ, vật liệu.', 'Đo trực tiếp trên hình vẽ để lấy kích thước: phải đọc con số được ghi.']),

  4: deep([
    ['I. Bản vẽ lắp', 'Diễn tả hình dạng, kết cấu của một sản phẩm và vị trí các chi tiết trong đó.', 'Dùng khi thiết kế, lắp ráp và sử dụng sản phẩm.'],
    ['II. Nội dung', 'Hình biểu diễn: cách các chi tiết ghép với nhau.', 'Kích thước: kích thước chung, kích thước lắp giữa các chi tiết.', 'Bảng kê: số thứ tự, tên, số lượng, vật liệu của từng chi tiết.', 'Khung tên.'],
    ['III. Trình tự đọc', 'Khung tên → bảng kê → hình biểu diễn → kích thước → phân tích chi tiết → tổng hợp (trình tự tháo, lắp).'],
  ], ['Bản vẽ chi tiết và bản vẽ lắp', ['Tiêu chí', 'Bản vẽ chi tiết', 'Bản vẽ lắp'],
    ['Thể hiện', 'Một chi tiết', 'Nhiều chi tiết ghép lại'], ['Bảng kê', 'Không có', 'Có'],
    ['Yêu cầu kĩ thuật gia công', 'Có', 'Thường không có'], ['Dùng để', 'Chế tạo, kiểm tra chi tiết', 'Lắp ráp, sử dụng, bảo trì']],
  ['Bảng kê của một bộ vòng đai ghi: bu lông M10 – 2 cái; vòng đệm – 2 cái; đai ốc – 2 cái; vòng đai – 2 cái. Lắp xong thừa một vòng đệm. Kết luận gì?', ['Theo bảng kê cần 2 vòng đệm.', 'Thừa một nghĩa là một bu lông chưa có vòng đệm.'], 'Lắp thiếu. Phải tháo bu lông đó ra và lắp lại đúng thứ tự: bu lông – vòng đệm – đai ốc.'],
  ['Bỏ qua bảng kê nên thiếu, thừa chi tiết.', 'Dùng bản vẽ lắp để gia công chi tiết: bản vẽ lắp không đủ kích thước để chế tạo.']),

  5: deep([
    ['I. Bản vẽ nhà', 'Là loại bản vẽ xây dựng thường gặp, dùng để thiết kế và thi công ngôi nhà.'],
    ['II. Các hình biểu diễn', 'Mặt đứng: hình chiếu mặt ngoài ngôi nhà, thường là mặt chính.', 'Mặt bằng: hình cắt ngang ngôi nhà ở khoảng lưng cửa sổ, cho thấy tường, cửa, các phòng. Quan trọng nhất.', 'Mặt cắt: cắt đứng ngôi nhà, cho thấy chiều cao các tầng, cầu thang, móng, mái.'],
    ['III. Trình tự đọc', 'Khung tên → hình biểu diễn → kích thước → các bộ phận (số phòng, cửa đi, cửa sổ, cầu thang).'],
  ], ['Tìm thông tin ở hình nào?', ['Muốn biết', 'Xem ở', 'Vì sao'],
    ['Vị trí, diện tích các phòng', 'Mặt bằng', 'Nhìn từ trên xuống thấy tường ngăn'], ['Chiều cao tầng, mái', 'Mặt cắt', 'Cắt đứng nên thấy độ cao'],
    ['Vẻ đẹp bên ngoài', 'Mặt đứng', 'Là hình chiếu mặt ngoài'], ['Số cửa sổ của từng phòng', 'Mặt bằng', 'Cửa được vẽ bằng kí hiệu trên tường']],
  ['Phòng ngủ trên mặt bằng ghi 4000 × 3500. Tính diện tích.', ['Đơn vị trên bản vẽ là mm: 4000 mm = 4 m; 3500 mm = 3,5 m.', 'Diện tích: 4 × 3,5 = 14 m².'], '14 m².'],
  ['Đọc 4000 là 4000 cm hoặc 4000 m: đơn vị là mm.', 'Cho rằng mặt bằng là hình nhìn từ trên mái nhà: đó là hình cắt ngang, đã bỏ phần trên.']),

  6: deep([
    ['I. Vật liệu kim loại', 'Kim loại đen: thành phần chính là sắt. Thép có hàm lượng carbon không quá 2,14%; gang lớn hơn 2,14%.', 'Kim loại màu: đồng, nhôm và hợp kim. Dẻo, dẫn điện, dẫn nhiệt tốt, ít bị ăn mòn.'],
    ['II. Vật liệu phi kim loại', 'Chất dẻo nhiệt: mềm khi nóng, tái chế được. Chất dẻo nhiệt rắn: cứng, chịu nhiệt, không tái chế được.', 'Cao su: đàn hồi, giảm chấn, cách điện.'],
    ['III. Nhận biết', 'Quan sát màu, mặt gãy; cầm so khối lượng; thử độ cứng, độ dẻo bằng cách bẻ, dũa; thử với nam châm.'],
  ], ['Vật liệu quanh em', ['Vật liệu', 'Đặc điểm nhận biết', 'Ví dụ sản phẩm'],
    ['Thép', 'Màu xám sáng, cứng, dẻo, hút nam châm', 'Khung xe đạp, kéo'], ['Gang', 'Màu xám đen, nặng, giòn', 'Chảo gang, nắp cống'],
    ['Nhôm', 'Trắng bạc, rất nhẹ', 'Nồi, khung cửa'], ['Đồng', 'Đỏ hoặc vàng, dẻo', 'Lõi dây điện'], ['Cao su', 'Kéo giãn được, trở lại hình cũ', 'Lốp xe, đế giày']],
  ['Vì sao lõi dây điện làm bằng đồng còn vỏ làm bằng nhựa?', ['Đồng dẫn điện tốt, dẻo nên kéo được thành sợi.', 'Nhựa cách điện, dẻo nên bọc kín được.'], 'Lõi để dẫn điện, vỏ để người chạm vào không bị giật.'],
  ['Cho rằng kim loại nào cũng hút nam châm: đồng, nhôm không hút.', 'Nhầm gang với thép: gang giòn, rơi mạnh có thể vỡ.']),

  7: deep([
    ['I. Vì sao cần truyền và biến đổi chuyển động', 'Động cơ và bộ phận làm việc thường đặt xa nhau, cần tốc độ khác nhau và dạng chuyển động khác nhau.'],
    ['II. Truyền chuyển động', 'Truyền động đai: nhờ ma sát giữa dây đai và bánh đai; êm nhưng có thể trượt.', 'Truyền động xích và bánh răng: nhờ ăn khớp; tỉ số truyền chính xác.', 'Tỉ số truyền: i = n₁/n₂ = D₂/D₁ (đai) = Z₂/Z₁ (xích, bánh răng), với bánh 1 là bánh dẫn.'],
    ['III. Biến đổi chuyển động', 'Tay quay – con trượt: quay thành tịnh tiến qua lại và ngược lại. Ví dụ máy khâu, pít tông.', 'Tay quay – thanh lắc: quay thành lắc và ngược lại. Ví dụ quạt có tuốc năng, máy khâu đạp chân.'],
  ], ['So sánh các bộ truyền', ['Bộ truyền', 'Nguyên lí', 'Ưu điểm', 'Ví dụ'],
    ['Đai', 'Ma sát', 'Êm, truyền xa, giá rẻ', 'Máy khâu, máy xay xát'], ['Xích', 'Ăn khớp', 'Không trượt, truyền khá xa', 'Xe đạp, xe máy'],
    ['Bánh răng', 'Ăn khớp', 'Gọn, chính xác, truyền lực lớn', 'Đồng hồ, hộp số']],
  ['Xe đạp có đĩa xích 48 răng, líp 16 răng. Đạp 60 vòng/phút thì bánh sau quay bao nhiêu vòng/phút?', ['Đĩa là bánh dẫn: Z₁ = 48; líp: Z₂ = 16.', 'n₂ = n₁ × Z₁/Z₂ = 60 × 48/16 = 180.'], '180 vòng/phút: đạp một vòng, bánh sau quay ba vòng.'],
  ['Cho rằng bánh lớn quay nhanh hơn: bánh nhiều răng hơn quay chậm hơn.', 'Để dây đai chùng: đai trượt, tỉ số truyền không còn đúng.']),

  8: deep([
    ['I. Đo và vạch dấu', 'Thước lá đo kích thước không cần chính xác cao. Thước cặp đo đường kính trong, ngoài, chiều sâu, chính xác tới 0,1 mm hoặc hơn.', 'Vạch dấu: bôi phấn màu, dùng mũi vạch, chấm dấu, thước để đánh dấu ranh giới gia công.'],
    ['II. Cưa', 'Cắt đứt vật liệu hoặc cắt rãnh. Lắp lưỡi cưa sao cho răng hướng về phía trước.', 'Đẩy cưa thì ấn nhẹ, kéo về thì không ấn.'],
    ['III. Đục', 'Bóc lớp vật liệu dày hơn 0,5 mm. Đeo kính, có lưới chắn phoi.'],
    ['IV. Dũa', 'Lấy đi lớp rất mỏng để bề mặt phẳng, nhẵn. Dũa phá trước, dũa mịn sau. Không thổi phoi bằng miệng.'],
  ], ['Chọn dụng cụ', ['Việc cần làm', 'Dụng cụ', 'Lưu ý an toàn'],
    ['Cắt rời thanh thép', 'Cưa tay', 'Kẹp chặt vật, đỡ phần sắp rời'], ['Bóc lớp vật liệu dày', 'Đục, búa', 'Đeo kính, đầu búa chắc cán'],
    ['Làm phẳng, nhẵn bề mặt', 'Dũa', 'Dũa phải có cán, không thổi phoi'], ['Đo đường kính lỗ', 'Thước cặp', 'Không đo khi vật đang quay']],
  ['Thước cặp loại 0,1 mm: vạch 0 của du xích nằm qua vạch 23 mm, vạch thứ 4 của du xích trùng với một vạch trên thước chính. Đọc số đo.', ['Phần nguyên: 23 mm.', 'Phần lẻ: 4 × 0,1 = 0,4 mm.'], '23,4 mm.'],
  ['Ấn mạnh cả lúc kéo cưa về: răng cưa nhanh cùn, dễ gãy.', 'Dùng dũa không có cán: chuôi nhọn đâm vào tay.']),

  9: deep([
    ['I. Một số nghề phổ biến', 'Kĩ sư cơ khí: thiết kế, tổ chức chế tạo máy.', 'Kĩ thuật viên cơ khí: hỗ trợ thiết kế, lắp đặt, vận hành, bảo trì.', 'Thợ cơ khí: thợ hàn, thợ tiện, thợ lắp ráp, thợ sửa chữa.'],
    ['II. Yêu cầu', 'Phẩm chất: cẩn thận, kiên trì, có trách nhiệm, tuân thủ an toàn.', 'Năng lực: đọc bản vẽ, dùng dụng cụ, máy; hiểu vật liệu; ngày càng cần tin học.'],
    ['III. Nơi đào tạo và làm việc', 'Sau lớp 9 có thể học trung cấp nghề; sau lớp 12 học cao đẳng, đại học.', 'Làm việc ở nhà máy, xưởng cơ khí, công ty xây dựng, cơ sở sửa chữa.'],
  ], ['Ai làm việc gì?', ['Nghề', 'Công việc', 'Trình độ thường cần'],
    ['Kĩ sư cơ khí', 'Thiết kế máy, tính toán', 'Đại học'], ['Kĩ thuật viên cơ khí', 'Lắp đặt, kiểm tra, bảo trì máy', 'Cao đẳng'],
    ['Thợ hàn', 'Nối các chi tiết kim loại', 'Sơ cấp, trung cấp nghề'], ['Thợ vận hành máy CNC', 'Gia công theo chương trình', 'Trung cấp, cao đẳng']],
  ['Bạn Nam học khá Toán, thích vẽ và tháo lắp đồ chơi, muốn đi làm sớm. Tư vấn cho bạn hai lựa chọn.', ['Sau lớp 9: học trung cấp nghề cơ khí, vừa học văn hóa vừa học nghề.', 'Sau lớp 12: học cao đẳng hoặc đại học cơ khí, đi làm muộn hơn nhưng cơ hội rộng hơn.'], 'Cả hai đều hợp; chọn theo hoàn cảnh gia đình và mong muốn. Học nghề rồi vẫn có thể học lên.'],
  ['Cho rằng nghề thợ không cần học: thợ giỏi phải đọc bản vẽ, tính toán, hiểu máy.', 'Cho rằng con gái không theo được nghề cơ khí.']),

  10: deep([
    ['I. Nhiệm vụ', 'Làm một chi tiết đơn giản bằng dụng cụ cầm tay, ví dụ móc treo chìa khóa, ke góc, thẻ tên bằng nhôm.'],
    ['II. Các bước', '1. Vẽ phác, ghi kích thước.', '2. Chọn vật liệu, dụng cụ.', '3. Đo, vạch dấu trên phôi.', '4. Cưa, đục, khoan lỗ, dũa.', '5. Kiểm tra bằng thước, hoàn thiện, trình bày.'],
    ['III. An toàn và vệ sinh', 'Kẹp chặt phôi trên ê tô, đeo kính, găng khi cầm tấm sắc cạnh.', 'Dũa hết cạnh sắc. Quét phoi bằng chổi, phân loại phế liệu.'],
  ], ['Phiếu làm móc khóa nhôm', ['Bước', 'Dụng cụ', 'Yêu cầu'],
    ['Vạch dấu', 'Thước lá, mũi vạch', 'Đúng 50 × 20 mm, lỗ cách mép 5 mm'], ['Cưa', 'Cưa tay, ê tô', 'Chừa 1 mm để dũa'],
    ['Khoan lỗ', 'Khoan, mũi Ø4', 'Có giáo viên hướng dẫn'], ['Dũa', 'Dũa phá, dũa mịn', 'Hết cạnh sắc, bo tròn góc'], ['Kiểm tra', 'Thước lá, thước cặp', 'Sai lệch không quá 0,5 mm']],
  ['Phôi nhôm dài 220 mm, mỗi móc khóa dài 50 mm, mỗi đường cưa mất 2 mm. Cắt được tối đa mấy cái?', ['4 cái cần 4 × 50 = 200 mm và 4 đường cưa (hoặc 3 nếu cái cuối trùng mép): 206–208 mm, vừa.', '5 cái cần ít nhất 250 mm: không đủ.'], 'Tối đa 4 cái. Luôn tính cả bề rộng đường cưa.'],
  ['Cưa đúng vạch, không chừa lượng dư: dũa xong bị hụt kích thước.', 'Bỏ qua bước dũa cạnh sắc: dễ đứt tay.']),

  11: deep([
    ['I. Tai nạn điện', 'Xảy ra khi có dòng điện chạy qua cơ thể người hoặc do hồ quang điện.', 'Hậu quả: co giật, bỏng, ngã, ngừng thở, ngừng tim, tử vong.'],
    ['II. Nguyên nhân', 'Tiếp xúc trực tiếp: chạm vào dây trần, ổ điện, sửa điện khi chưa cắt nguồn.', 'Tiếp xúc gián tiếp: chạm vào vỏ kim loại của đồ điện bị rò điện.', 'Vi phạm khoảng cách an toàn với đường dây cao áp, trạm biến áp.', 'Đến gần dây điện đứt rơi xuống đất.'],
    ['III. Mức nguy hiểm phụ thuộc', 'Độ lớn dòng điện, thời gian dòng điện chạy qua, đường đi của dòng điện (qua tim nguy hiểm nhất), da ướt hay khô.'],
  ], ['Nhận diện nguy hiểm', ['Tình huống', 'Loại nguyên nhân', 'Nên làm'],
    ['Thả diều gần đường dây điện', 'Vi phạm khoảng cách an toàn', 'Chơi ở nơi trống, xa dây điện'], ['Cắm phích khi tay ướt', 'Tiếp xúc trực tiếp', 'Lau khô tay'],
    ['Chạm vỏ tủ lạnh thấy tê', 'Tiếp xúc gián tiếp', 'Rút điện, gọi thợ, nối đất'], ['Dây điện đứt rơi sau bão', 'Đến gần dây đứt', 'Đứng xa, báo người lớn, điện lực']],
  ['Vì sao chim đậu trên một dây điện trần không bị giật, còn người đứng dưới đất chạm vào thì bị?', ['Chim chạm một dây, hai chân gần như cùng điện áp nên dòng qua chim rất nhỏ.', 'Người chạm dây và đứng trên đất: có chênh lệch điện áp giữa dây và đất.', 'Dòng điện chạy từ dây qua người xuống đất.'], 'Vì cơ thể người nối dây điện với đất, tạo đường cho dòng điện đi qua.'],
  ['Nghĩ rằng phải chạm vào mới bị giật: đến quá gần dây cao áp có thể bị phóng điện.', 'Nghĩ rằng điện 220 V không chết người.']),

  12: deep([
    ['I. Nguyên tắc khi dùng điện', 'Dùng dây dẫn, phích cắm, ổ cắm còn tốt, không hở lõi.', 'Không cắm quá nhiều đồ công suất lớn vào một ổ.', 'Nối đất đồ dùng có vỏ kim loại; lắp thiết bị chống giật.', 'Tránh xa đường dây cao áp, trạm biến áp.'],
    ['II. Nguyên tắc khi sửa điện', 'Cắt cầu dao, rút phích, tắt công tắc trước khi sửa; treo biển báo.', 'Dùng dụng cụ có cán cách điện, đứng trên vật khô cách điện.', 'Kiểm tra bằng bút thử điện trước khi chạm vào.'],
    ['III. Dụng cụ an toàn điện', 'Găng tay, ủng, thảm cao su; kìm, tua vít cán bọc cách điện; bút thử điện.'],
  ], ['Dụng cụ và công dụng', ['Dụng cụ', 'Công dụng', 'Lưu ý'],
    ['Bút thử điện', 'Kiểm tra vật có điện hay không', 'Tay chạm kẹp kim loại ở cuối bút, không chạm đầu bút'], ['Găng cao su', 'Cách điện cho tay', 'Không thủng, không ướt'],
    ['Kìm cán bọc cách điện', 'Cắt, giữ dây', 'Cầm phần bọc cách điện'], ['Thảm cao su', 'Cách điện với đất', 'Đặt ở nơi khô ráo']],
  ['Ổ cắm chịu được tối đa 10 A ở 220 V. Cắm cùng lúc ấm siêu tốc 1500 W và bàn là 1000 W có an toàn không?', ['Công suất tối đa: 10 × 220 = 2200 W.', 'Tổng: 1500 + 1000 = 2500 W, lớn hơn 2200 W.'], 'Không an toàn: ổ cắm nóng lên, có thể cháy. Phải dùng lần lượt hoặc hai ổ thuộc hai mạch.'],
  ['Tắt công tắc rồi sửa ngay: dây tới công tắc vẫn có thể có điện, phải cắt cầu dao.', 'Dùng dây đồng thay cầu chì bị đứt: mất tác dụng bảo vệ.']),

  13: deep([
    ['I. Tách nạn nhân khỏi nguồn điện', 'Bình tĩnh, tuyệt đối không chạm tay trần vào nạn nhân khi chưa cắt điện.', 'Ngắt cầu dao, rút phích. Nếu không được: đứng trên vật khô, dùng gậy gỗ, nhựa khô gạt dây ra.', 'Với đường dây cao áp: không tự cứu, gọi điện lực cắt điện, gọi 115 hoặc 114.'],
    ['II. Sơ cứu', 'Còn tỉnh: đặt nằm nghỉ nơi thoáng, theo dõi, gọi người lớn, y tế.', 'Bất tỉnh, còn thở: đặt nằm nghiêng, nới quần áo, giữ ấm.', 'Không thở, không có mạch: gọi 115 rồi ép tim ngoài lồng ngực kết hợp thổi ngạt.'],
    ['III. Ép tim, thổi ngạt', 'Đặt nạn nhân nằm ngửa trên nền cứng. Hai bàn tay chồng lên nhau ở giữa ngực.', 'Ép sâu khoảng 5 cm, 100–120 lần mỗi phút. Cứ 30 lần ép thì thổi ngạt 2 lần.'],
  ], ['Xử lí theo tình trạng', ['Tình trạng', 'Việc cần làm', 'Không nên'],
    ['Còn chạm vào nguồn điện', 'Ngắt điện hoặc gạt dây bằng vật cách điện', 'Kéo bằng tay trần'], ['Tỉnh, tê tay chân', 'Cho nằm nghỉ, theo dõi, đi khám', 'Để tự đi lại ngay'],
    ['Bất tỉnh, còn thở', 'Đặt nằm nghiêng, gọi 115', 'Cho uống nước'], ['Ngừng thở, ngừng tim', 'Ép tim, thổi ngạt liên tục', 'Chờ xe cấp cứu mới làm']],
  ['Em bé chạm vào máy giặt bị rò điện và không buông tay ra được. Ghi 4 việc em làm theo thứ tự.', ['Hô gọi người lớn, không chạm vào em bé.', 'Ngắt cầu dao hoặc rút phích máy giặt.', 'Kiểm tra em bé còn tỉnh, còn thở không.', 'Gọi 115, sơ cứu theo tình trạng.'], 'An toàn của người cứu là trước tiên: nếu em cũng bị giật thì không ai cứu được ai.'],
  ['Hắt nước để "dập điện": nước dẫn điện, càng nguy hiểm.', 'Thấy nạn nhân tỉnh lại là thôi: vẫn phải đưa đi khám vì có thể loạn nhịp tim sau đó.']),

  14: deep([
    ['I. Cấu trúc chung', 'Nguồn điện: pin, ắc quy, máy phát, lưới điện.', 'Truyền dẫn, đóng cắt, điều khiển, bảo vệ: dây dẫn, công tắc, cầu dao, cầu chì, aptomat, mạch điều khiển.', 'Phụ tải (tải tiêu thụ): đèn, quạt, bếp điện, động cơ.'],
    ['II. Sơ đồ khối', 'Nguồn điện → truyền dẫn, đóng cắt, điều khiển, bảo vệ → phụ tải.'],
    ['III. Mạch kín, mạch hở', 'Dòng điện chỉ chạy khi mạch kín. Công tắc mở làm mạch hở, đèn tắt.', 'Cầu chì, aptomat mắc nối tiếp, tự ngắt khi quá tải hoặc ngắn mạch.'],
  ], ['Bộ phận và chức năng', ['Bộ phận', 'Chức năng', 'Ví dụ'],
    ['Nguồn điện', 'Cung cấp điện năng', 'Pin, ắc quy, ổ điện'], ['Dây dẫn', 'Dẫn dòng điện', 'Dây đồng bọc nhựa'],
    ['Thiết bị đóng cắt', 'Đóng, ngắt dòng điện', 'Công tắc, cầu dao'], ['Thiết bị bảo vệ', 'Tự ngắt khi có sự cố', 'Cầu chì, aptomat'], ['Phụ tải', 'Biến điện năng thành dạng khác', 'Đèn, quạt, bếp']],
  ['Đèn pin bật không sáng. Nêu trình tự kiểm tra.', ['Nguồn: pin còn điện không, lắp đúng cực chưa.', 'Truyền dẫn: tiếp điểm có gỉ, lỏng không.', 'Đóng cắt: công tắc có hỏng không.', 'Phụ tải: thay thử bóng.'], 'Đi lần lượt từ nguồn đến tải sẽ tìm ra chỗ hỏng.'],
  ['Mắc công tắc song song với đèn: bật công tắc là ngắn mạch.', 'Cho rằng đèn sáng vì dòng điện "chạy hết" vào đèn: dòng phải quay về nguồn.']),

  15: deep([
    ['I. Cảm biến', 'Là thiết bị biến đại lượng cần đo (ánh sáng, nhiệt độ, độ ẩm, khói, chuyển động) thành tín hiệu điện.'],
    ['II. Mô đun cảm biến', 'Gồm cảm biến và mạch điện tử đi kèm, tín hiệu ra dùng được ngay cho mạch điều khiển.', 'Loại dùng cho mạch đơn giản có thêm rơ le: đủ điều kiện thì tự đóng hoặc ngắt thiết bị điện.', 'Thường có núm chỉnh ngưỡng tác động.'],
    ['III. Các loại phổ biến', 'Cảm biến ánh sáng, nhiệt độ, độ ẩm, hồng ngoại (chuyển động), khí gas, khói.'],
  ], ['Chọn cảm biến', ['Cảm biến', 'Đo đại lượng', 'Ứng dụng'],
    ['Ánh sáng', 'Độ sáng của môi trường', 'Đèn đường tự bật khi trời tối'], ['Nhiệt độ', 'Nóng, lạnh', 'Quạt tự chạy khi nóng, tủ lạnh'],
    ['Độ ẩm', 'Độ ẩm của đất hoặc không khí', 'Tưới cây tự động'], ['Hồng ngoại', 'Người chuyển động', 'Đèn hành lang, cửa tự động'], ['Khói, khí gas', 'Nồng độ khói, gas', 'Báo cháy, báo rò gas']],
  ['Đèn ngủ có mô đun cảm biến ánh sáng bật cả ban ngày khi trời hơi râm. Chỉnh thế nào?', ['Ngưỡng tác động đang quá cao: chỉ hơi tối đã bật.', 'Vặn núm chỉnh để ngưỡng thấp xuống.', 'Thử lại lúc chập tối.'], 'Giảm ngưỡng độ sáng để đèn chỉ bật khi thật sự tối.'],
  ['Cho rằng cảm biến tự bật đèn: cảm biến chỉ cho tín hiệu, rơ le mới đóng điện.', 'Đặt cảm biến ánh sáng ngay cạnh bóng đèn nó điều khiển: đèn sẽ nhấp nháy.']),

  16: deep([
    ['I. Cấu trúc mạch', 'Nguồn điện → mô đun cảm biến (có rơ le) → phụ tải.', 'Khi đại lượng đo vượt ngưỡng, rơ le đóng tiếp điểm, tải được cấp điện.'],
    ['II. Các bước lắp', '1. Vẽ sơ đồ mạch, chọn mô đun và tải.', '2. Kiểm tra thiết bị, đọc kí hiệu các chân (nguồn +, −; đầu ra COM, NO, NC).', '3. Nối dây khi chưa có điện.', '4. Kiểm tra, cấp nguồn, chỉnh ngưỡng, chạy thử.'],
    ['III. An toàn', 'Trong lớp học dùng nguồn một chiều điện áp thấp (pin, adapter 5–12 V), tải là đèn LED, quạt nhỏ, máy bơm mini.'],
    ['IV. Tiếp điểm rơ le', 'NO (thường mở): bình thường hở, có tín hiệu thì đóng. NC (thường đóng): ngược lại. COM: chân chung.'],
  ], ['Ba mạch thường gặp', ['Mạch', 'Mô đun', 'Điều kiện bật', 'Tải'],
    ['Đèn tự động', 'Cảm biến ánh sáng', 'Trời tối', 'Đèn LED'], ['Quạt tự động', 'Cảm biến nhiệt độ', 'Nhiệt độ trên 30 °C', 'Quạt nhỏ'],
    ['Tưới cây tự động', 'Cảm biến độ ẩm đất', 'Đất khô', 'Máy bơm mini']],
  ['Mạch tưới cây lắp xong thì bơm chạy khi đất ướt và dừng khi đất khô. Sửa thế nào?', ['Mạch hoạt động ngược với yêu cầu.', 'Dây tải đang nối vào nhầm tiếp điểm NC thay cho NO (hoặc ngược lại).', 'Ngắt nguồn, chuyển dây sang tiếp điểm còn lại.'], 'Đổi chân nối tải giữa NO và NC, không cần mua mô đun mới.'],
  ['Nối dây khi mạch đang có điện.', 'Nối nhầm cực nguồn của mô đun: có thể cháy.']),

  17: deep([
    ['I. Một số nghề phổ biến', 'Kĩ sư điện: thiết kế hệ thống điện, thiết bị điện.', 'Kĩ thuật viên kĩ thuật điện: hỗ trợ thiết kế, lắp đặt, vận hành, kiểm tra.', 'Thợ điện: lắp đặt, bảo dưỡng, sửa chữa đường dây, thiết bị, mạng điện trong nhà.'],
    ['II. Yêu cầu', 'Hiểu về mạch điện, đọc được sơ đồ; dùng thành thạo dụng cụ đo.', 'Cẩn thận, tuân thủ an toàn điện; sức khỏe tốt, không sợ độ cao với thợ đường dây.'],
    ['III. Triển vọng', 'Điện mặt trời, xe điện, nhà thông minh, trạm sạc cần nhiều nhân lực.'],
  ], ['Ba nhóm nghề', ['Nghề', 'Công việc', 'Môi trường làm việc'],
    ['Kĩ sư điện', 'Thiết kế, tính toán, quản lí', 'Văn phòng, công trình'], ['Kĩ thuật viên điện', 'Lắp đặt, đo kiểm, vận hành', 'Nhà máy, trạm điện'],
    ['Thợ điện', 'Đi dây, sửa chữa', 'Nhà ở, công trường, trên cột điện']],
  ['Lan thích tìm chỗ hỏng của đồ điện, cẩn thận nhưng hay chóng mặt khi lên cao. Nghề nào hợp, nghề nào nên tránh?', ['Thích tìm lỗi, cẩn thận: hợp với sửa chữa, đo kiểm.', 'Chóng mặt trên cao: không hợp với đường dây.'], 'Hợp với thợ sửa thiết bị điện hoặc kĩ thuật viên kiểm tra; nên tránh thợ lắp đặt đường dây.'],
  ['Cho rằng biết sửa bóng đèn ở nhà là đủ làm thợ điện: phải được đào tạo và cấp thẻ an toàn.', 'Chọn nghề chỉ vì bạn bè chọn.']),

  18: deep([
    ['I. Thiết kế kĩ thuật là gì', 'Là hoạt động sáng tạo tìm ra giải pháp cho một vấn đề và thể hiện nó thành hồ sơ kĩ thuật để chế tạo sản phẩm.'],
    ['II. Mục đích, vai trò', 'Với người dùng: tạo ra sản phẩm tiện lợi, an toàn hơn.', 'Với nhà sản xuất: sản phẩm tốt hơn, chi phí hợp lí.', 'Thúc đẩy công nghệ phát triển.'],
    ['III. Các yếu tố cần xem xét', 'Tính thẩm mĩ, nhân trắc (kích thước cơ thể người), an toàn, năng lượng, vòng đời sản phẩm.'],
    ['IV. Ngành nghề liên quan', 'Kĩ sư cơ khí, kĩ sư điện, nhà thiết kế sản phẩm công nghiệp, kiến trúc sư.'],
  ], ['Yếu tố ảnh hưởng đến thiết kế', ['Yếu tố', 'Câu hỏi cần trả lời', 'Ví dụ với chiếc bàn học'],
    ['Thẩm mĩ', 'Có đẹp, hợp không gian không?', 'Màu sáng, bo góc'], ['Nhân trắc', 'Có vừa với người dùng không?', 'Chiều cao điều chỉnh được'],
    ['An toàn', 'Có thể gây hại không?', 'Không cạnh sắc, sơn không độc'], ['Vòng đời', 'Dùng xong thì sao?', 'Gỗ tái chế, thay được từng phần']],
  ['Vì sao ghế trong lớp mẫu giáo thấp hơn ghế ở trường THCS?', ['Trẻ mẫu giáo có chân ngắn hơn.', 'Ghế quá cao thì chân không chạm đất, mỏi và dễ ngã.'], 'Vì nhà thiết kế phải dựa trên kích thước cơ thể người dùng (yếu tố nhân trắc).'],
  ['Cho rằng thiết kế chỉ là vẽ cho đẹp: phải dùng được, an toàn, chế tạo được.', 'Bỏ qua người dùng, thiết kế theo ý thích của mình.']),

  19: deep([
    ['I. Năm bước cơ bản', '1. Xác định vấn đề, xây dựng tiêu chí cần đạt.', '2. Tìm hiểu tổng quan, đề xuất và lựa chọn giải pháp.', '3. Xây dựng nguyên mẫu.', '4. Thử nghiệm, đánh giá, điều chỉnh.', '5. Lập hồ sơ kĩ thuật.'],
    ['II. Lưu ý', 'Tiêu chí phải đo được: "giữ được sách nặng 5 kg", không viết "thật chắc".', 'Nguyên mẫu có thể làm bằng bìa, gỗ, in 3D.', 'Thử chưa đạt thì quay lại bước trước, không phải là thất bại.'],
  ], ['Thiết kế giá đỡ điện thoại', ['Bước', 'Việc làm', 'Kết quả'],
    ['Xác định vấn đề', 'Điện thoại hay đổ khi xem bài giảng', 'Tiêu chí: đứng vững, nghiêng 60°, dưới 50 nghìn đồng'], ['Chọn giải pháp', 'So sánh bìa, gỗ, dây thép', 'Chọn bìa cứng gấp'],
    ['Làm nguyên mẫu', 'Cắt, gấp theo bản vẽ', 'Mẫu số 1'], ['Thử nghiệm', 'Đặt 3 cỡ điện thoại, gõ nhẹ', 'Máy lớn bị đổ, cần đế rộng hơn'], ['Lập hồ sơ', 'Bản vẽ, cách làm, kết quả thử', 'Người khác làm lại được']],
  ['Viết lại tiêu chí "hộp bút đẹp và bền" cho đo được.', ['Đẹp: ít nhất 8 trong 10 bạn được hỏi thích kiểu dáng.', 'Bền: rơi từ mặt bàn 75 cm ba lần không vỡ.'], 'Tiêu chí đo được thì mới biết sản phẩm đạt hay chưa.'],
  ['Làm ngay nguyên mẫu khi chưa có tiêu chí.', 'Chỉ nghĩ ra một giải pháp: cần vài phương án để so sánh.']),

  20: deep([
    ['I. Nhiệm vụ', 'Thiết kế, lắp hệ thống tự tưới khi đất khô và tự dừng khi đất đủ ẩm.'],
    ['II. Phân tích hệ thống', 'Đầu vào: cảm biến độ ẩm đất.', 'Xử lí: mô đun so sánh với ngưỡng đã chỉnh, điều khiển rơ le.', 'Đầu ra: máy bơm mini đưa nước qua ống tới gốc cây.'],
    ['III. Các bước thực hiện', 'Xác định yêu cầu → chọn linh kiện → vẽ sơ đồ → lắp mạch (chưa cấp điện) → chỉnh ngưỡng → chạy thử với chậu cây → báo cáo.'],
    ['IV. An toàn', 'Dùng nguồn 5–12 V. Để mạch điện cao hơn và cách xa nước. Lau khô tay.'],
  ], ['Vật liệu và vai trò', ['Thành phần', 'Vai trò', 'Lưu ý'],
    ['Cảm biến độ ẩm đất', 'Đo độ ẩm', 'Cắm sâu gần rễ, không ngập phần mạch'], ['Mô đun rơ le', 'Đóng, ngắt bơm', 'Đúng điện áp 5 V hoặc 12 V'],
    ['Máy bơm mini', 'Đưa nước lên', 'Luôn ngập nước khi chạy'], ['Nguồn', 'Cấp điện', 'Đủ dòng cho bơm'], ['Ống dẫn', 'Dẫn nước tới gốc', 'Không gấp khúc']],
  ['Bơm cho 100 ml mỗi giây. Chậu cần 500 ml mỗi lần tưới, mỗi ngày 2 lần. Bình 10 lít dùng được mấy ngày?', ['Mỗi ngày: 500 × 2 = 1000 ml = 1 lít.', '10 lít : 1 lít = 10 ngày.', 'Mỗi lần bơm chạy 5 giây.'], '10 ngày. Nên đổ thêm nước sớm hơn để bơm không chạy khô.'],
  ['Để bơm chạy khi hết nước: bơm nhanh hỏng.', 'Chỉnh ngưỡng quá cao nên đất lúc nào cũng ướt, cây thối rễ.']),
}

# Các phương pháp đánh giá trong EngineLab

EngineLab kết hợp đánh giá bằng điểm số với đánh giá bằng nhận xét, theo hướng dẫn của Thông tư 22/2021/TT-BGDĐT. Có ba hình thức chính:

- giáo viên đánh giá theo tiêu chí;
- học sinh tự đánh giá;
- dữ liệu học tập tự động, dùng làm minh chứng cho đánh giá thường xuyên.

## Bảng tổng hợp

| Phương pháp | Người đánh giá | Công cụ trong app | Kết quả lưu lại |
|---|---|---|---|
| Trắc nghiệm nhiều lựa chọn | Hệ thống chấm | Kiểm tra nhanh mỗi bài, ngân hàng luyện tập, kiểm tra chương | Điểm từng lượt, câu hay sai của lớp |
| Trắc nghiệm đúng/sai theo cấu trúc đề THPT | Hệ thống chấm | Đề thi THPT, Phần II | Điểm theo số ý đúng |
| Đánh giá qua thực hành trên mô hình | Hệ thống ghi nhận | Mô hình 3D, thí nghiệm của từng bài, phòng thí nghiệm mạch điện | Số lớp kiến thức đã xem, điểm chốt hoàn thành |
| **Đánh giá sản phẩm theo tiêu chí (rubric)** *(mới)* | Giáo viên | Lớp học: giao nhiệm vụ có tiêu chí, chấm theo 4 mức | Mức đạt từng tiêu chí, điểm tính tự động, nhận xét |
| **Học sinh tự đánh giá sản phẩm** *(mới)* | Học sinh | Khi nộp bài, học sinh tự chấm theo cùng bộ tiêu chí | Mức tự đánh giá, được đặt cạnh mức giáo viên chấm |
| **Học sinh tự đánh giá mục tiêu bài học** *(mới)* | Học sinh | Trang bài học, mục "Em đạt mục tiêu bài học đến đâu?" | Mức đạt từng ý chính; báo cáo lớp nêu ý chưa vững |

## Đánh giá theo tiêu chí

Giáo viên đặt tối đa 8 tiêu chí, mỗi tiêu chí có số điểm riêng. App có sẵn hai mẫu có tổng 10 điểm:

- mẫu "Báo cáo, bài viết";
- mẫu "Sản phẩm, mô hình".

Mỗi tiêu chí được chấm theo 4 mức. Điểm của một tiêu chí bằng số điểm của tiêu chí đó nhân với tỉ lệ của mức đạt:

| Mức | Tỉ lệ điểm |
|---|---|
| Chưa đạt | 0% |
| Đạt | 50% |
| Tốt | 75% |
| Xuất sắc | 100% |

Ví dụ: một rubric gồm ba tiêu chí 4, 3 và 3 điểm, được chấm các mức Xuất sắc, Đạt và Tốt. Điểm là 4 + 1,5 + 2,25 = **7,75**.

Máy chủ tự tính điểm từ các mức đã chọn. Giáo viên không nhập tay điểm tổng, nên điểm luôn khớp với tiêu chí.

## Học sinh tự đánh giá

**Sản phẩm.** Trước khi nộp bài, học sinh tự chọn mức đạt cho từng tiêu chí và ghi điều mình làm tốt, điều muốn cải thiện. Khi chấm, giáo viên thấy mức học sinh tự đánh giá ngay dưới mỗi tiêu chí. Sau khi được chấm, học sinh xem bảng so sánh hai cột "Em tự đánh giá" và "Giáo viên đánh giá". Tiêu chí nào hai bên đánh giá khác nhau sẽ được làm nổi bật, giúp học sinh rèn năng lực tự đánh giá.

**Mục tiêu bài học.** Học sinh tự xếp mình vào một trong ba mức cho từng ý chính của bài: "Chưa vững", "Hiểu, làm được", "Vận dụng được".
- Kết quả **không tính điểm**.
- Báo cáo lớp và file CSV liệt kê những ý học sinh tự nhận là chưa vững, kèm câu hỏi học sinh ghi lại, để giáo viên hỗ trợ.
- Chỉ lần tự đánh giá gần nhất của mỗi bài được dùng. Các lần trước vẫn được lưu làm lịch sử tiến bộ.
- Số điện thoại, email trong phần ghi chú tự động được che, theo [quy tắc bảo vệ dữ liệu](responsible-ai.md).

## Vị trí trong mã nguồn

- **Quy tắc tính điểm:** `backend/assessment.py`. Bản sao cho giao diện ở `frontend/src/utils/assessment.js`.
- **API Lớp học:** `backend/routes/classroom.py`, gồm rubric khi giao nhiệm vụ, phần tự đánh giá khi nộp bài, chấm theo tiêu chí và `GET /api/classroom/my-submissions`.
- **API tự đánh giá mục tiêu bài học:** `backend/routes/assessment.py`.
- **Giao diện:** các component trong `frontend/src/components/assessment/`.
- **Kiểm thử:** `backend/tests/test_assessment_methods.py` và `frontend/src/utils/assessment.test.js`.

## Hướng phát triển

- **Đánh giá đồng đẳng:** học sinh chấm ẩn danh bài của bạn cùng lớp theo rubric.
- **Hồ sơ học tập:** gom sản phẩm, điểm rubric và các lần tự đánh giá của một học sinh qua cả học kì.

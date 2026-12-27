// The user guide: one list of tasks per role, written with the labels the app really shows,
// plus the topics that concern everyone. Each task links to the page where it is done.
import { SHOW_MATERIALS } from './features'

export const GUIDE_ROLES = [
  { id: 'student', label: 'Học sinh' },
  { id: 'teacher', label: 'Giáo viên' },
]

export const QUICK_START = {
  student: [
    'Đăng kí với vai trò Học sinh, nhập lớp hoặc mã lớp giáo viên cấp.',
    'Mở Trang chủ, chọn khối, chương rồi bài cần học.',
    'Học trên mô hình, làm Kiểm tra nhanh, xem Tiến độ để biết việc tiếp theo.',
  ],
  teacher: [
    'Đăng kí với vai trò Giáo viên bằng Mã trường (hoặc mã mời) hoặc bằng Gmail do trường cấp (nút Google), và ghi các lớp mình dạy.',
    'Tạo mã lớp ở trang Xác minh, gửi mã cho học sinh.',
    'Soạn bài, tạo đề trong Không gian AI; dùng Lớp học, Phòng quiz và Tiến độ để dạy và theo dõi.',
  ],
}

export const GUIDE_TASKS = {
  student: [
    {
      id: 'account',
      title: 'Tạo tài khoản và vào lớp',
      to: '/register',
      linkLabel: 'Đăng kí',
      steps: [
        'Bấm “Đăng kí”, chọn vai trò Học sinh, nhập họ tên và Mã lớp do giáo viên cung cấp. Chưa có mã thì bấm “Tự nhập lớp và trường”.',
        'Mật khẩu cần ít nhất 8 kí tự, có cả chữ và số, không chứa tên đăng nhập.',
        'Nếu thấy dòng “Giáo viên chưa xác nhận bạn thuộc lớp này”, em vẫn học bình thường; kết quả hiện với giáo viên sau khi được xác nhận.',
      ],
    },
    {
      id: 'lesson',
      title: 'Học một bài',
      to: '/',
      linkLabel: 'Mở Trang chủ',
      steps: [
        'Ở Trang chủ, chọn khối 10, 11 hoặc 12, chọn chương rồi chọn bài.',
        SHOW_MATERIALS ? 'Đọc các ý chính và mục tiêu; bài giảng, tài liệu PDF nằm ở ô “Tài liệu của bài”.' : 'Đọc các ý chính và mục tiêu của bài.',
        'Dùng hàng nút dưới tên bài: mô hình 3D, phòng lab, hỏi AI, phòng quiz, kiểm tra nhanh. Ba thẻ Học, Luyện, Tự kiểm tra chia nội dung bài.',
        'Học xong, bấm “Đánh dấu hoàn thành” để giáo viên và trang Tiến độ ghi nhận.',
      ],
    },
    {
      id: 'model',
      title: 'Học trên mô hình 3D',
      to: '/lessons/110602/3d',
      linkLabel: 'Thử mô hình động cơ',
      steps: [
        'Kéo để xoay, cuộn chuột hoặc chụm hai ngón tay để phóng to; “Góc nhìn chuẩn” đưa mô hình về vị trí ban đầu.',
        'Bấm vào một chi tiết để xem tên và chức năng theo sách; chọn “Lớp kiến thức” để tô sáng một nhóm chi tiết.',
        'Thao tác ngay dưới mô hình (chọn số, đạp phanh, xoay vô lăng, gạt công tắc…) và đọc bảng số liệu thay đổi theo.',
        'Làm theo khung “Thí nghiệm của bài này”; số liệu là giá trị dạy học, chuyển động quay được làm chậm để quan sát.',
      ],
    },
    {
      id: 'practice',
      title: 'Luyện tập và kiểm tra',
      to: '/practice-bank',
      linkLabel: 'Mở Luyện tập',
      steps: [
        'Kiểm tra nhanh ở cuối mỗi bài: mỗi câu chỉ tính lần trả lời đầu tiên.',
        'Trang Luyện tập có đề theo chương, đề kiểm tra cuối năm theo ma trận và đề luyện tốt nghiệp 50 phút.',
        'Bấm “Nộp bài” để xem điểm, đáp án, lời giải thích, mức độ và năng lực của từng câu.',
      ],
    },
    {
      id: 'quiz',
      title: 'Vào phòng quiz của lớp',
      to: '/game-rooms/join',
      linkLabel: 'Vào phòng quiz',
      steps: [
        'Mở “Phòng quiz”, nhập Mã phòng 6 số giáo viên chiếu trên bảng và Tên hiển thị.',
        'Trả lời trước khi hết giờ: đúng được 500 điểm, trả lời càng nhanh được thêm tới 500 điểm.',
        'Chỉ lần chọn đầu tiên được tính; bảng xếp hạng hiện sau mỗi câu.',
      ],
    },
    {
      id: 'progress',
      title: 'Xem tiến độ và việc nên làm tiếp',
      to: '/progress',
      linkLabel: 'Mở Tiến độ',
      steps: [
        'Trang Tiến độ cho biết bài đã học, điểm kiểm tra và bài nên ôn lại.',
        'Mỗi gợi ý ghi rõ lí do, ví dụ “điểm kiểm tra nhanh dưới 60%”, để em biết cần làm gì.',
      ],
    },
    {
      id: 'career',
      title: 'Trải nghiệm nghề',
      to: '/career',
      linkLabel: 'Mở Một ngày làm nghề',
      steps: [
        'Ở các bài về ngành nghề (lớp 10 Bài 7, lớp 11 Bài 2 và 16, lớp 12 Bài 2 và 14), bấm “Trải nghiệm nghề”.',
        'Chọn một nghề, xử lí ba tình huống ở nơi làm việc; mỗi lựa chọn đều có giải thích.',
        'Cuối ca, tự đánh giá em có thích nghề đó không; “Hồ sơ nghề” gợi ý ngành học phù hợp.',
      ],
    },
    {
      id: 'tutor',
      title: 'Hỏi gia sư AI',
      to: '/ai-workspace',
      linkLabel: 'Mở Không gian AI',
      steps: [
        'Mở bài học rồi bấm hỏi trợ lí, để AI biết em đang học bài nào.',
        'Chọn mức hỗ trợ: “Gợi ý”, “Gợi ý thêm”, “Xem lời giải”. Lời giải đầy đủ mở sau khi em đã tự thử ít nhất 2 lượt.',
        'Mỗi ngày có số lượt hỏi giới hạn (hiện ở góc khung chat). Khi lớp đang kiểm tra, giáo viên có thể khóa AI.',
        'Thấy câu trả lời sai, bấm “Báo sai kiến thức”: giáo viên sẽ rà soát và ghi lại kiến thức đúng.',
        'Không nhập họ tên, số điện thoại, địa chỉ; AI có thể sai, hãy đối chiếu với sách giáo khoa.',
      ],
    },
  ],
  teacher: [
    {
      id: 'account',
      title: 'Tài khoản giáo viên và xác minh',
      to: '/register',
      linkLabel: 'Đăng kí',
      steps: [
        'Tài khoản giáo viên được xác minh bằng Mã trường hoặc Gmail của trường; không cần khai thêm thông tin cá nhân. Lớp được tính trong từng trường, nên 11A1 của hai trường không lẫn nhau.',
        'Cách 1: nhập Mã trường do quản trị viên cấp (mã mời có hạn cũng dùng được).',
        'Cách 2: chọn “Gmail của trường”, bấm nút Google và chọn tài khoản email trường. Ô “Lớp bạn dạy”: ghi các lớp, cách nhau bởi dấu phẩy; sửa lại bất cứ lúc nào ở trang Xác minh tài khoản → Lớp tôi dạy.',
        'Mã đúng: tài khoản được xác minh ngay, nhận các lớp nhà trường đã gán; menu hiện “Giáo viên ✓” và mục “Xác minh”.',
        'Mã sai hoặc hết hạn: liên hệ quản trị viên để được cấp mã mới.',
      ],
    },
    {
      id: 'class-code',
      title: 'Tạo mã lớp và duyệt học sinh',
      to: '/accounts',
      linkLabel: 'Mở Xác minh',
      steps: [
        'Ở trang Xác minh, tạo Mã lớp cho từng lớp và gửi cho học sinh; thu hồi mã khi không dùng nữa.',
        'Học sinh đăng kí bằng tên lớp (không có mã) sẽ nằm trong danh sách chờ xác minh; kiểm tra rồi duyệt.',
        'Giáo viên chỉ xem được học sinh của lớp mình được phân công.',
      ],
    },
    {
      id: 'classroom',
      title: SHOW_MATERIALS ? 'Thông báo, học liệu và nhiệm vụ' : 'Thông báo và nhiệm vụ',
      to: '/classroom',
      linkLabel: 'Mở Lớp học',
      steps: [
        'Bảng tin lớp: chọn lớp, viết rồi bấm “Đăng thông báo”.',
        ...(SHOW_MATERIALS ? ['Học liệu: chia sẻ tài liệu cho lớp, có thể gắn với một bài.'] : []),
        'Nhiệm vụ: bấm “Tạo nhiệm vụ nộp bài”, chọn lớp và hạn nộp; theo dõi ở “Bài đã nộp”.',
      ],
    },
    {
      id: 'quiz',
      title: 'Thiết kế và mở phòng quiz',
      to: '/game-rooms',
      linkLabel: 'Mở Phòng quiz',
      steps: [
        'Bấm “+ Trò chơi mới”, đặt tên, tích một hoặc nhiều bài để lấy câu từ ngân hàng, hoặc tự soạn câu hỏi.',
        'Bấm “Lưu thiết kế” để giữ trò chơi với tài khoản, mở lại được ở máy khác.',
        '“Mở phòng trực tuyến” tạo mã 6 số cho học sinh vào từ máy của mình; bấm “Bắt đầu”, “Công bố đáp án” rồi chuyển câu.',
        'Không có mạng hoặc máy chủ: chọn “Trình chiếu trên lớp (chia đội)” để cả lớp chơi trên màn chiếu với 2–4 đội.',
      ],
    },
    {
      id: 'signals',
      title: 'Theo dõi tín hiệu học tập',
      to: '/classroom',
      linkLabel: 'Xem tín hiệu',
      steps: [
        'Ô “Tín hiệu học tập của lớp” liệt kê từng tín hiệu của mỗi học sinh kèm tên bài, ví dụ điểm kiểm tra dưới 60 hoặc bài đang học chưa mở lại trong 7 ngày.',
        'Đây là gợi ý để thầy cô xem xét, không phải kết luận về năng lực; học sinh chưa bắt đầu học có mức riêng “Chưa bắt đầu học”.',
      ],
    },
    {
      id: 'exams',
      title: 'Kho đề và đề theo ma trận',
      to: '/practice-bank',
      linkLabel: 'Mở Kho đề',
      steps: [
        '“Tự chọn bài”: tích một hoặc nhiều bài, chọn số câu rồi làm ngay hoặc in đề kèm đáp án.',
        'Kho đề có ngân hàng câu hỏi theo bài, đề theo chương và đề kiểm tra cuối năm theo ma trận Công văn 7991.',
        'Mỗi câu ghi mức độ (Biết, Hiểu, Vận dụng) và thành phần năng lực; hãy rà soát trước khi dùng để kiểm tra lấy điểm.',
      ],
    },
    ...(SHOW_MATERIALS ? [{
      id: 'materials',
      title: 'Thư viện tài liệu',
      to: '/materials',
      linkLabel: 'Mở Tài liệu',
      steps: [
        'Bài giảng và tài liệu PDF của ba khối được xếp theo chương, bài; tìm theo tên bài.',
        'Mở xem trực tiếp hoặc bấm “Tải” để dùng khi không có mạng.',
      ],
    }] : []),
    {
      id: 'ai-drafts',
      title: 'Soạn hồ sơ chuyên môn bằng AI',
      to: '/ai-workspace',
      linkLabel: 'Mở Không gian AI',
      steps: [
        'Chọn việc: soạn bài, phiếu học tập, bài học STEM, tạo đề, tiêu chí chấm, kế hoạch năm, họp tổ, nhận xét, phụ đạo.',
        'Chọn khối, tích một hoặc nhiều bài (hay cả chương), bấm một mẫu yêu cầu rồi sửa cho phù hợp.',
        'Kế hoạch bài dạy theo Phụ lục IV – CV 5512; đề theo CV 7991 gồm ma trận, bản đặc tả, đề, đáp án và hướng dẫn chấm.',
        'Thông số khác mặc định (số câu, thời gian, tỉ lệ mức độ, có trả lời ngắn) thì ghi luôn vào yêu cầu.',
        'Xem ở “Xem trước”, sửa ở “Chỉnh sửa”, đọc mục “GV cần kiểm tra”, tick xác nhận đã rà soát rồi bấm “Tải Word (.doc)”.',
      ],
    },
    {
      id: 'observation',
      title: 'Dự giờ và chấm bài dạy',
      to: '/du-gio',
      linkLabel: 'Mở phiếu dự giờ',
      steps: [
        'Chọn điểm cho 12 tiêu chí của Phụ lục V – CV 5512; bấm tên tiêu chí để xem nguyên văn.',
        'Phiếu tự cộng điểm và xếp loại khi đã chấm đủ 12 tiêu chí.',
        'Ghi ưu điểm, góp ý rồi bấm “Tải Word”. Phiếu không lưu trên máy chủ.',
      ],
    },
    {
      id: 'ai-safety',
      title: 'Khóa AI khi kiểm tra và rà soát câu trả lời',
      to: '/ai-safety',
      linkLabel: 'Mở An toàn AI',
      steps: [
        'Trước giờ kiểm tra, chọn thời gian rồi bấm “Bắt đầu kiểm tra” cho lớp: học sinh lớp đó không dùng được AI đến hết giờ.',
        'Mục “Câu trả lời bị báo” liệt kê câu học sinh báo sai; chọn “AI trả lời sai” (ghi kiến thức đúng) hoặc “AI trả lời đúng”.',
        'Ô số liệu cho biết số lượt dùng AI trong ngày, không có nội dung tin nhắn của học sinh.',
      ],
    },
    {
      id: 'own-key',
      title: 'Dùng khóa API Gemini riêng',
      to: '/account',
      linkLabel: 'Mở Tài khoản',
      steps: [
        'Không bắt buộc. Tạo khóa tại aistudio.google.com/apikey (đăng nhập Google, bấm “Create API key”).',
        'Vào Tài khoản, mục “Khóa API Gemini riêng”, dán khóa, bấm “Kiểm tra và lưu”.',
        'Khóa chỉ lưu trên trình duyệt này và không bị giới hạn lượt của trường; chi phí tính vào tài khoản Google của bạn.',
        'Máy dùng chung: bấm “Xóa khóa” trước khi rời đi. Khóa báo lỗi thì xóa khóa để dùng lại khóa của trường.',
      ],
    },
  ],
}

export const COMMON_TOPICS = [
  {
    id: 'sign-in',
    title: 'Đăng nhập',
    to: '/login',
    linkLabel: 'Mở Đăng nhập',
    steps: [
      'Học sinh, giáo viên và quản trị viên dùng chung một ô đăng nhập: nhập tên đăng nhập hoặc email và mật khẩu.',
      'Đang mở một trang thì bị yêu cầu đăng nhập, đăng nhập xong sẽ quay về đúng trang đó.',
      'Ô báo “Phím Caps Lock đang bật” khi gõ mật khẩu chữ hoa. Sai 5 lần sẽ bị tạm khóa 15 phút.',
      'Báo “Chưa kết nối được máy chủ”: kiểm tra mạng rồi thử lại; không tạo tài khoản mới.',
    ],
  },
  {
    id: 'ai-rules',
    title: 'Quy tắc dùng AI an toàn',
    steps: [
      'Mọi câu trả lời của AI có nhãn “Nội dung do AI tạo” và có thể sai: luôn đối chiếu với sách giáo khoa và thầy cô.',
      'Không nhập họ tên đầy đủ, số điện thoại, địa chỉ, mật khẩu; hệ thống tự che email, số điện thoại, số CCCD.',
      'Gia sư gợi ý trước, giải sau; không dùng AI để làm hộ bài kiểm tra.',
      'Khi buồn bã hay bị bắt nạt, AI không trả lời thay người lớn mà hướng dẫn tìm người tin cậy và gọi tổng đài 111.',
      'Bản nháp giáo án, đề do AI soạn phải được giáo viên rà soát trước khi dùng.',
    ],
  },
  {
    id: 'vr',
    title: 'Xem mô hình bằng kính thực tế ảo',
    steps: [
      'Mở mô hình 3D bằng trình duyệt của kính (ví dụ Meta Quest Browser), bấm “Xem bằng VR” và cho phép trình duyệt dùng thiết bị.',
      'Mô hình được đặt thu nhỏ trên một mặt bàn trước mặt. Chĩa tay cầm vào chi tiết để xem tên, chức năng và thao tác.',
      'Nút cò chuyển lớp kiến thức, nút bóp tạm dừng hoặc chạy tiếp. Nút chỉ hiện khi trình duyệt hỗ trợ WebXR.',
      'Phòng lab VR “Lắp mạch đèn cầu thang” (Công nghệ 12, Bài 10–11): mở từ trang bài học, làm 6 bước an toàn; trong kính chĩa tay cầm vào aptomat, công tắc, các cực để thao tác.',
    ],
  },
  {
    id: 'offline',
    title: 'Khi không kết nối được máy chủ',
    steps: [
      'Ứng dụng vẫn mở được bài học, mô hình, câu hỏi và phòng quiz chế độ trình chiếu; tiến độ được lưu tạm trên máy.',
      'Khi có kết nối lại, tiến độ chưa gửi được đồng bộ tự động, mỗi sự kiện chỉ được ghi một lần.',
      'Trong lúc ngoại tuyến, giáo viên chưa thấy kết quả của học sinh.',
    ],
  },
  {
    id: 'account-data',
    title: 'Tài khoản, bảo mật và dữ liệu cá nhân',
    to: '/account',
    linkLabel: 'Mở Tài khoản',
    steps: [
      'Bấm vào tên của mình ở góc phải để mở trang Tài khoản: xem hệ thống lưu gì và ai xem được.',
      '“Tải dữ liệu của tôi (JSON)” tải toàn bộ dữ liệu của mình; học sinh có thể “Xóa tài khoản” cùng dữ liệu học tập.',
      'Đổi mật khẩu hoặc chọn “Đăng xuất trên mọi thiết bị khác” khi nghi lộ mật khẩu. Đăng nhập sai 5 lần sẽ bị tạm khóa 15 phút.',
      'Dùng máy chung: bấm “Xóa dữ liệu của tôi trên máy này” trước khi rời đi.',
    ],
  },
]

export const FAQ = [
  ['Vì sao AI chỉ đưa gợi ý mà chưa cho lời giải?', 'Gia sư mở lời giải đầy đủ sau khi em đã tự thử ít nhất 2 lượt trong cùng cuộc trò chuyện. Hãy trả lời câu hỏi gợi mở của AI rồi bấm “Xem lời giải”.'],
  ['AI báo hết lượt hoặc đang khóa?', 'Mỗi tài khoản có số lượt hỏi mỗi ngày, lượt mới có lại sau 0 giờ. “Đang khóa” nghĩa là lớp đang kiểm tra; AI tự mở lại khi hết giờ.'],
  ['Khóa API riêng báo lỗi “hết tín dụng” hoặc “không hợp lệ”?', 'Kiểm tra lại khóa và thanh toán trên AI Studio, hoặc bấm “Xóa khóa” trong Tài khoản để quay về khóa của trường.'],
  ['Vì sao em không thấy kết quả của mình ở trang giáo viên?', 'Có thể giáo viên chưa xác nhận em thuộc lớp, hoặc máy đang ngoại tuyến và chưa đồng bộ. Kiểm tra dòng thông báo trên đầu trang và kết nối mạng.'],
  ['Mô hình 3D không hiện hoặc chạy chậm?', 'Thử trình duyệt Chrome hoặc Edge bản mới, đóng bớt thẻ, rồi bấm “Góc nhìn chuẩn”. Máy rất cũ có thể không hỗ trợ đồ họa 3D.'],
  ['Không có nút “Xem bằng VR”?', 'Nút chỉ hiện trên trình duyệt hỗ trợ WebXR, thường là trình duyệt của kính thực tế ảo. Trên máy tính và điện thoại, mô hình vẫn dùng bình thường.'],
  ['Quên mật khẩu thì làm thế nào?', 'Bấm “Quên mật khẩu?” ở trang đăng nhập. Xin quản trị viên của trường một mã đặt lại (dùng một lần, hiệu lực 24 giờ), nhập tên đăng nhập, mã và mật khẩu mới. Giáo viên đăng kí bằng Gmail của trường có thể bấm nút Google để tự đặt lại, không cần mã.'],
  ['Câu hỏi trong ứng dụng có dùng để kiểm tra lấy điểm được không?', 'Ngân hàng câu hỏi là dữ liệu khởi tạo, chưa được tổ chuyên môn thẩm định; giáo viên nên rà soát trước khi dùng cho bài kiểm tra chính thức.'],
]

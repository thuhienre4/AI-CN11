"""Which grades the catalog covers and how the AI should speak to each.

Catalog ids start with the grade: course 601 and 1001, lesson 60101 and 100101. A lesson a teacher adds by hand has
another id and belongs to no grade here.
"""
import re

GRADES = (6, 7, 8, 9, 10, 11, 12)
LOWER_SECONDARY = (6, 7, 8, 9)
BOOK_NAMES = {
    6: "Công nghệ 6 - Nhà ở, thực phẩm, trang phục, đồ dùng điện",
    7: "Công nghệ 7 - Trồng trọt, lâm nghiệp, chăn nuôi, thủy sản",
    8: "Công nghệ 8 - Vẽ kĩ thuật, cơ khí, điện, thiết kế kĩ thuật",
    9: "Công nghệ 9 - Định hướng nghề nghiệp và mô đun tự chọn",
}


def grade_of_class(name: str | None) -> int | None:
    """"11A2" and "6B" give 11 and 6; "61" gives nothing."""
    match = re.match(r"\s*(?:lớp\s*|khối\s*)?(\d+)", name or "", re.IGNORECASE)
    grade = int(match.group(1)) if match else None
    return grade if grade in GRADES else None


def grade_of_lesson(lesson_id: int | None) -> int | None:
    grade = (lesson_id or 0) // 10000
    return grade if grade in GRADES else None


# Grade 9 has three modules (chapters of their own) and a school teaches one; frontend/src/utils/modules.js has this rule too
MODULES = (902, 903, 904)


def studied_module(started_lesson_ids) -> int:
    """The module a student is taken to study: the one they opened most lessons of, else the first."""
    counts = [sum(1 for lesson_id in started_lesson_ids if lesson_id // 100 == module) for module in MODULES]
    return MODULES[counts.index(max(counts))]


def in_scope(lesson_id: int, grade: int | None, module: int = MODULES[0]) -> bool:
    """Whether a lesson belongs to what a student is expected to study. Without a known grade that is what the app
    offered before grades 6 to 9 were added: grades 10 to 12 and the lessons teachers add."""
    if lesson_id // 100 in MODULES and lesson_id // 100 != module:
        return False
    lesson_grade = grade_of_lesson(lesson_id)
    if grade is None:
        return lesson_grade not in LOWER_SECONDARY
    return lesson_grade in (grade, None)


def student_note(lesson_id: int | None) -> str:
    """Added to the tutor's instruction for lessons of grades 6 to 9; empty for the others."""
    grade = grade_of_lesson(lesson_id)
    if grade not in LOWER_SECONDARY:
        return ""
    return (
        f"\n\nNGƯỜI HỌC: học sinh lớp {grade} (THCS), khoảng {grade + 5}–{grade + 6} tuổi. "
        "Dùng câu ngắn, từ dễ; giải thích ngay mỗi thuật ngữ mới; lấy ví dụ trong nhà, ở trường. "
        "Không dùng công thức hoặc kiến thức của cấp THPT. "
        "Việc có điện, bếp, dao kéo, hóa chất, thuốc trừ sâu: nhắc em nhờ người lớn làm cùng, không hướng dẫn em tự sửa điện."
    )


def teacher_note(lesson_id: int | None) -> str:
    """Added to a teacher's drafting rules, which are written for upper secondary school."""
    grade = grade_of_lesson(lesson_id)
    if grade not in LOWER_SECONDARY:
        return ""
    level, short = ("Trung cấp 1", "TC1") if grade <= 7 else ("Trung cấp 2", "TC2")
    return (
        f"\n\n## CẤP HỌC CỦA BẢN NHÁP NÀY (ưu tiên hơn các mục trên): THCS, lớp {grade}\n"
        f"- Sách: Công nghệ {grade} – Kết nối tri thức với cuộc sống. Phần đầu văn bản ghi TRƯỜNG THCS và Công nghệ {grade}, không ghi THPT.\n"
        "- Thời lượng một tiết: 45 phút. Yêu cầu, từ ngữ, ví dụ vừa sức học sinh THCS; không đưa nội dung THPT.\n"
        f"- Năng lực số: dùng mức **{level} ({short})** thay cho Nâng cao 1 ở mọi chỗ.\n"
        "- Không soạn theo định dạng thi tốt nghiệp THPT.\n"
        "- Hoạt động có điện, nhiệt, dao kéo, hóa chất phải có người lớn giám sát và lưu ý an toàn."
    )

"""Assessment methods beyond the multiple-choice quiz, following Circular 22/2021/TT-BGDĐT:
criterion-referenced (rubric) grading of products, student self-assessment of a product against the same
rubric, and self-assessment of a lesson's learning objectives."""

from fastapi import HTTPException, status


# Four levels shared by every rubric; a level earns this fraction of the criterion's points.
RUBRIC_LEVELS = (
    {"label": "Chưa đạt", "fraction": 0.0},
    {"label": "Đạt", "fraction": 0.5},
    {"label": "Tốt", "fraction": 0.75},
    {"label": "Xuất sắc", "fraction": 1.0},
)

# Three levels a student uses to rate how well they reached a learning objective.
OBJECTIVE_LEVELS = ("Chưa vững, cần hỗ trợ", "Hiểu và làm được", "Vận dụng, giải thích được cho bạn")
NEEDS_SUPPORT = 0

SELF_ASSESSMENT_EVENT = "self_assessment"


def rubric_total(rubric: list[dict] | None) -> float:
    return round(sum(float(item["points"]) for item in rubric or []), 2)


def check_levels(levels: list[int] | None, rubric: list[dict] | None, *, field: str) -> list[int] | None:
    """One level (0-3) per criterion, or nothing at all."""
    if levels is None:
        return None
    if not rubric:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, f"Nhiệm vụ này không có tiêu chí để {field}.")
    if len(levels) != len(rubric) or any(level not in range(len(RUBRIC_LEVELS)) for level in levels):
        raise HTTPException(
            status.HTTP_422_UNPROCESSABLE_ENTITY,
            f"Cần chọn một mức (0-{len(RUBRIC_LEVELS) - 1}) cho mỗi tiêu chí trong {len(rubric)} tiêu chí.",
        )
    return levels


def rubric_score(rubric: list[dict], levels: list[int]) -> float:
    """Points earned: each criterion's points times the fraction of the level reached."""
    return round(sum(float(item["points"]) * RUBRIC_LEVELS[level]["fraction"] for item, level in zip(rubric, levels)), 2)

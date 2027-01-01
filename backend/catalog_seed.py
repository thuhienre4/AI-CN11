import json
import logging
from pathlib import Path

from sqlalchemy.orm import Session

from database import SessionLocal
from models import Course, Lesson, Question, QuestionOption


logger = logging.getLogger("enginelab.catalog")
CATALOG_PATH = Path(__file__).resolve().parent / "data" / "course_catalog.json"
TEMPLATE_STEMS = ("Nhận định nào đúng nhất về", "Sản phẩm học tập nào phù hợp nhất với cách học môn Công nghệ")


def seed_catalog(db: Session, *, force: bool = False) -> dict[str, int | bool]:
    """Seed the API database from the same catalog bundled with the frontend.

    Existing installations are left untouched unless ``force`` is explicitly
    requested. This prevents a deployment from overwriting courses edited by a
    teacher while still making a fresh demo installation useful immediately.
    """
    existing_courses = db.query(Course).count()
    if existing_courses and not force:
        return {"seeded": False, "courses": existing_courses, "lessons": db.query(Lesson).count(), "questions": db.query(Question).count()}

    if not CATALOG_PATH.exists():
        logger.warning("Catalog seed file was not found at %s", CATALOG_PATH)
        return {"seeded": False, "courses": existing_courses, "lessons": 0, "questions": 0}

    catalog = json.loads(CATALOG_PATH.read_text(encoding="utf-8"))
    if force:
        db.query(QuestionOption).delete()
        db.query(Question).delete()
        db.query(Lesson).delete()
        db.query(Course).delete()
        db.flush()

    for item in catalog.get("courses", []):
        db.add(Course(**item))

    for item in catalog.get("lessons", []):
        db.add(Lesson(**item))

    for item in catalog.get("questions", []):
        question_data = {key: value for key, value in item.items() if key != "options"}
        question = Question(**question_data)
        db.add(question)
        for option in item.get("options", []):
            db.add(QuestionOption(question_id=question.id, **option))

    db.commit()
    result = {
        "seeded": True,
        "courses": len(catalog.get("courses", [])),
        "lessons": len(catalog.get("lessons", [])),
        "questions": len(catalog.get("questions", [])),
    }
    logger.info("Seeded learning catalog: %s", result)
    return result


def upgrade_template_questions(db: Session) -> int:
    """Replace questions still holding the old generated text.

    Ids stay the same, so past results keep pointing to their question. A question a teacher has
    rewritten no longer matches the templates and is left alone.
    """
    if not CATALOG_PATH.exists():
        return 0
    catalog = {item["id"]: item for item in json.loads(CATALOG_PATH.read_text(encoding="utf-8")).get("questions", [])}
    upgraded = 0
    for question in db.query(Question).filter(Question.id.in_(list(catalog))).all():
        if not question.text.startswith(TEMPLATE_STEMS):
            continue
        item = catalog[question.id]
        question.text = item["text"]
        question.difficulty = item["difficulty"]
        question.options.clear()
        db.flush()
        for option in item["options"]:
            db.add(QuestionOption(question_id=question.id, **option))
        upgraded += 1
    db.commit()
    if upgraded:
        logger.info("Replaced %s template questions", upgraded)
    return upgraded


def add_new_questions(db: Session) -> int:
    """Give lessons already on the server the questions added to the catalog later (the third and following of a
    lesson). A lesson that has any of them, or no question at all, is left as its teacher made it."""
    if not CATALOG_PATH.exists():
        return 0
    by_lesson: dict[int, list[dict]] = {}
    for item in json.loads(CATALOG_PATH.read_text(encoding="utf-8")).get("questions", []):
        by_lesson.setdefault(item["lesson_id"], []).append(item)
    present: dict[int, set[int]] = {}
    for question_id, lesson_id in db.query(Question.id, Question.lesson_id).all():
        present.setdefault(lesson_id, set()).add(question_id)
    added = 0
    for lesson_id, items in by_lesson.items():
        later = [item for item in items if item["id"] % 10 > 2]
        known = present.get(lesson_id)
        if not known or any(item["id"] in known for item in later):
            continue
        for item in later:
            db.add(Question(**{key: value for key, value in item.items() if key != "options"}))
            for option in item["options"]:
                db.add(QuestionOption(question_id=item["id"], **option))
            added += 1
    db.commit()
    if added:
        logger.info("Added %s questions to existing lessons", added)
    return added


def extend_lesson_notes(db: Session) -> int:
    """Lessons still holding the short text of an older catalog get the longer notes that start with it."""
    if not CATALOG_PATH.exists():
        return 0
    catalog = {item["id"]: item["content"] for item in json.loads(CATALOG_PATH.read_text(encoding="utf-8")).get("lessons", [])}
    changed = 0
    for lesson in db.query(Lesson).filter(Lesson.id.in_(list(catalog))).all():
        text, now = catalog[lesson.id] or "", (lesson.content or "").strip()
        if now and text != now and text.startswith(now):
            lesson.content = text
            changed += 1
    db.commit()
    if changed:
        logger.info("Extended the notes of %s lessons", changed)
    return changed


# Chapters written after their grade was already on servers
LATER_COURSES = (903, 904)


def add_new_grades(db: Session) -> int:
    """Give a server seeded before a grade was written the whole of that grade. A grade with any course of its own is
    left alone, so a chapter a teacher removed stays removed. The chapters in LATER_COURSES join a grade that is there,
    as long as none of them is: a school that removed one of them keeps it that way."""
    if not CATALOG_PATH.exists() or not db.query(Course.id).first():
        return 0
    catalog = json.loads(CATALOG_PATH.read_text(encoding="utf-8"))
    present = {course_id for (course_id,) in db.query(Course.id).all()}
    grades = {course_id // 100 for course_id in present}
    later = () if present & set(LATER_COURSES) else LATER_COURSES
    courses = [item for item in catalog.get("courses", []) if item["id"] // 100 not in grades or item["id"] in later]
    course_ids = {item["id"] for item in courses}
    lessons = [item for item in catalog.get("lessons", []) if item["course_id"] in course_ids]
    lesson_ids = {item["id"] for item in lessons}
    questions = [item for item in catalog.get("questions", []) if item["lesson_id"] in lesson_ids]
    db.add_all(Course(**item) for item in courses)
    db.flush()
    db.add_all(Lesson(**item) for item in lessons)
    db.flush()
    db.add_all(Question(**{key: value for key, value in item.items() if key != "options"}) for item in questions)
    db.flush()
    db.add_all(QuestionOption(question_id=item["id"], **option) for item in questions for option in item["options"])
    db.commit()
    if courses:
        logger.info("Added %s courses, %s lessons, %s questions of new grades and chapters", len(courses), len(lessons), len(questions))
    return len(lessons)


def seed_catalog_if_empty() -> dict[str, int | bool]:
    db = SessionLocal()
    try:
        result = seed_catalog(db)
        add_new_grades(db)
        upgrade_template_questions(db)
        add_new_questions(db)
        extend_lesson_notes(db)
        return result
    except Exception:
        db.rollback()
        logger.exception("Unable to seed the learning catalog")
        raise
    finally:
        db.close()


if __name__ == "__main__":
    print(seed_catalog_if_empty())

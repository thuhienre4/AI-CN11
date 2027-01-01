"""Grades 6 to 9: reading the grade, what counts as a student's work, and adding the grades to a server already in use."""
import json

import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

import catalog_seed
from database import Base
from grades import grade_of_class, grade_of_lesson, in_scope, student_note, studied_module, teacher_note
from models import Course, Lesson, Question, QuestionOption


@pytest.mark.parametrize("name, grade", [("6A1", 6), ("9B", 9), ("lớp 7C", 7), ("11A2", 11), ("61", None), ("5A", None), ("", None), (None, None)])
def test_grade_is_read_from_the_class_name(name, grade):
    assert grade_of_class(name) == grade


def test_scope_follows_the_grade_of_the_student():
    assert in_scope(60101, 6) and not in_scope(60101, 7) and not in_scope(100101, 6)
    assert in_scope(100101, None) and not in_scope(60101, None)
    assert in_scope(12, 6) and in_scope(12, None)  # a lesson a teacher added
    assert grade_of_lesson(90206) == 9 and grade_of_lesson(5) is None


def test_ai_notes_only_for_lower_secondary():
    assert "lớp 6" in student_note(60101) and "người lớn" in student_note(60101)
    assert student_note(110602) == "" == teacher_note(110602) == teacher_note(None)
    assert "TC1" in teacher_note(70101) and "TC2" in teacher_note(80101) and "THCS" in teacher_note(90206)


def test_new_grades_are_added_once_and_nothing_else_changes():
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    Base.metadata.create_all(engine)
    catalog = json.loads(catalog_seed.CATALOG_PATH.read_text(encoding="utf-8"))
    with sessionmaker(bind=engine)() as db:
        assert catalog_seed.add_new_grades(db) == 0  # an empty server is seeded whole, elsewhere
        for item in catalog["courses"]:
            if item["id"] >= 1000 and item["id"] != 1203:  # a chapter the school removed
                db.add(Course(**{**item, "title": "Tên giáo viên đặt"}))
        db.commit()
        assert catalog_seed.add_new_grades(db) == 76
        assert catalog_seed.add_new_grades(db) == 0
        assert db.get(Course, 1203) is None and db.get(Course, 1001).title == "Tên giáo viên đặt"
        assert db.query(Course).filter(Course.id < 1000).count() == 17
        assert db.query(Lesson).count() == 76 and db.query(Question).count() == 456
        assert db.query(QuestionOption).count() == 4 * 456
        assert db.query(QuestionOption).filter(QuestionOption.is_correct).count() == 456
        db.get(Lesson, 60101).title = "Đã sửa"
        db.delete(db.get(Course, 901))
        db.commit()
        catalog_seed.add_new_grades(db)
        assert db.get(Lesson, 60101).title == "Đã sửa"


def test_grade_9_counts_one_module_of_three():
    assert studied_module([]) == 902 and studied_module([90101, 90401, 90402, 90201]) == 904
    assert in_scope(90101, 9) and in_scope(90201, 9) and not in_scope(90301, 9)
    assert in_scope(90401, 9, 904) and not in_scope(90201, 9, 904) and in_scope(90101, 9, 904)


def test_modules_written_later_join_a_grade_already_on_the_server():
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    Base.metadata.create_all(engine)
    catalog = json.loads(catalog_seed.CATALOG_PATH.read_text(encoding="utf-8"))
    with sessionmaker(bind=engine)() as db:
        for item in catalog["courses"]:
            if item["id"] not in (903, 904, 702):
                db.add(Course(**item))
        db.commit()
        assert catalog_seed.add_new_grades(db) == 14
        assert catalog_seed.add_new_grades(db) == 0
        assert db.get(Course, 702) is None  # removed by the school before, stays removed
        db.delete(db.get(Course, 903))
        db.commit()
        assert catalog_seed.add_new_grades(db) == 0 and db.get(Course, 903) is None

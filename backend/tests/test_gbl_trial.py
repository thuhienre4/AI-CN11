import csv
import io

from gbl_stats import compare_gains, paired_summary, t_two_tailed_p
from models import Course, Lesson, Question, QuestionOption
from test_learning_workflow import api  # noqa: F401  (pytest fixture)
from test_review_evidence import assign_teacher_classes

CHAPTER = 1106  # Công nghệ 11, Chương VI. Động cơ đốt trong


def seed_chapter(Session):
    """Chương VI with four lessons of two questions each, like the real catalogue."""
    with Session() as db:
        db.add(Course(id=CHAPTER, title="Chương VI. Động cơ đốt trong"))
        for lesson_index in range(4):
            lesson_id = 110601 + lesson_index
            db.add(Lesson(id=lesson_id, course_id=CHAPTER, title=f"Bài {17 + lesson_index}", order=lesson_index + 1))
            for question_index in range(2):
                question_id = lesson_id * 10 + question_index
                db.add(Question(id=question_id, lesson_id=lesson_id, text=f"Câu {question_id}", points=1))
                db.add(QuestionOption(id=question_id * 10 + 1, question_id=question_id, text="Đúng", is_correct=True, order=2))
                db.add(QuestionOption(id=question_id * 10 + 2, question_id=question_id, text="Sai", is_correct=False, order=1))
        db.commit()


def answers(client, headers, Session, right: int):
    """Answer the chapter test with exactly `right` correct answers."""
    questions = client.get(f"/api/gbl/chapters/{CHAPTER}/test", headers=headers).json()
    chosen = {}
    with Session() as db:
        for index, question in enumerate(questions):
            options = db.query(QuestionOption).filter_by(question_id=question["id"]).all()
            pick = next(option for option in options if option.is_correct == (index < right))
            chosen[question["id"]] = pick.id
    return chosen, len(questions)


def play(client, headers, score=80):
    return client.post(f"/api/gbl/chapters/{CHAPTER}/game-sessions",
                       json={"score": score, "max_score": 100, "duration_seconds": 300, "rounds": [{"type": "sequence"}]},
                       headers=headers)


def test_p_values_match_the_t_table():
    assert round(t_two_tailed_p(2.228, 10), 3) == 0.05
    assert round(t_two_tailed_p(2.0, 10), 4) == 0.0734
    summary = paired_summary([(40, 70), (50, 65), (60, 90), (30, 55)])
    assert summary["mean_gain"] == 25 and summary["normalized_gain"] == 0.455 and summary["p"] < 0.01
    assert compare_gains([30, 15, 30, 25], [10, 5, 0, 15])["cohen_d"] > 2
    assert compare_gains([10], [5, 6]) is None


def test_the_trial_runs_pre_test_then_game_then_post_test(api):
    client, Session, _, headers = api
    seed_chapter(Session)
    student = headers["student"]
    status = client.get(f"/api/gbl/chapters/{CHAPTER}/status", headers=student).json()
    assert status["group"] == "open" and status["next_test"] == "pre" and not status["can_play"]
    assert status["question_count"] == 8  # four lessons, two questions each

    assert play(client, student).status_code == 409  # the game opens after the pre-test
    chosen, total = answers(client, student, Session, right=2)
    assert client.post(f"/api/gbl/chapters/{CHAPTER}/test", json={"phase": "post", "answers": chosen},
                       headers=student).status_code == 409
    pre = client.post(f"/api/gbl/chapters/{CHAPTER}/test", json={"phase": "pre", "answers": chosen}, headers=student)
    assert pre.status_code == 201 and pre.json()["score"] == round(100 * 2 / total, 1)
    assert client.post(f"/api/gbl/chapters/{CHAPTER}/test", json={"phase": "pre", "answers": chosen},
                       headers=student).status_code == 409

    # The post-test waits for one finished game
    assert client.get(f"/api/gbl/chapters/{CHAPTER}/status", headers=student).json()["next_test"] is None
    assert play(client, student, score=120).status_code == 422
    assert play(client, student).json()["percent"] == 80
    chosen, _ = answers(client, student, Session, right=6)
    post = client.post(f"/api/gbl/chapters/{CHAPTER}/test", json={"phase": "post", "answers": chosen}, headers=student)
    assert post.json()["score"] == 75
    final = client.get(f"/api/gbl/chapters/{CHAPTER}/status", headers=student).json()
    assert final["pre"]["score"] == 25 and final["post"]["score"] == 75 and final["best_game_percent"] == 80


def test_control_class_takes_both_tests_without_the_game(api):
    client, Session, _, headers = api
    seed_chapter(Session)
    assign_teacher_classes(Session, "11A1")
    assert client.put("/api/gbl/groups", json={"course_id": CHAPTER, "class_name": "11A2", "group": "control"},
                      headers=headers["teacher"]).status_code == 403
    assert client.put("/api/gbl/groups", json={"course_id": CHAPTER, "class_name": "11A1", "group": "control"},
                      headers=headers["student"]).status_code == 403
    assert client.put("/api/gbl/groups", json={"course_id": CHAPTER, "class_name": "11A1", "group": "control"},
                      headers=headers["teacher"]).status_code == 200
    student = headers["student"]
    chosen, _ = answers(client, student, Session, right=4)
    client.post(f"/api/gbl/chapters/{CHAPTER}/test", json={"phase": "pre", "answers": chosen}, headers=student)
    status = client.get(f"/api/gbl/chapters/{CHAPTER}/status", headers=student).json()
    assert status["group"] == "control" and not status["can_play"] and status["next_test"] == "post"
    assert play(client, student).status_code == 403


def test_teacher_report_compares_the_groups_and_exports_csv(api):
    client, Session, identities, headers = api
    seed_chapter(Session)
    assign_teacher_classes(Session, "11A1, 11A2")
    for class_name, group in (("11A1", "experimental"), ("11A2", "control")):
        client.put("/api/gbl/groups", json={"course_id": CHAPTER, "class_name": class_name, "group": group},
                   headers=headers["teacher"])
    # 11A1 (student) plays and improves 2 -> 7; 11A2 (other) takes the tests only, 3 -> 4
    for key, before, after, plays in (("student", 2, 7, True), ("other", 3, 4, False)):
        chosen, _ = answers(client, headers[key], Session, right=before)
        client.post(f"/api/gbl/chapters/{CHAPTER}/test", json={"phase": "pre", "answers": chosen}, headers=headers[key])
        if plays:
            play(client, headers[key])
        chosen, _ = answers(client, headers[key], Session, right=after)
        client.post(f"/api/gbl/chapters/{CHAPTER}/test", json={"phase": "post", "answers": chosen}, headers=headers[key])

    assert client.get(f"/api/gbl/report?course_id={CHAPTER}", headers=headers["student"]).status_code == 403
    report = client.get(f"/api/gbl/report?course_id={CHAPTER}", headers=headers["teacher"]).json()
    experimental, control = report["groups"]["experimental"], report["groups"]["control"]
    assert experimental["n"] == 1 and experimental["mean_gain"] == 62.5 and experimental["played"] == 1
    assert control["n"] == 1 and control["mean_gain"] == 12.5 and control["played"] == 0
    assert report["comparison"] is None  # a comparison needs at least two students per group
    row = next(item for item in report["students"] if item["student_id"] == identities["student"])
    assert row["group"] == "experimental" and row["normalized_gain"] == round(62.5 / 75, 3)

    response = client.get(f"/api/gbl/report.csv?course_id={CHAPTER}", headers=headers["teacher"])
    rows = list(csv.reader(io.StringIO(response.content.decode("utf-8-sig"))))
    assert rows[0][2] == "Nhóm" and {row[2] for row in rows[1:]} == {"Thực nghiệm", "Đối chứng"}

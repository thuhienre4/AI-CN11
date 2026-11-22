import json

from assessment import rubric_score
from models import AssignmentSubmission
from test_learning_workflow import api  # noqa: F401  (pytest fixture)
from test_review_evidence import assign_teacher_classes

LESSON = 110101
RUBRIC = [
    {"name": "Nội dung đúng kiến thức", "description": "Mô tả đủ bốn kì", "points": 4},
    {"name": "Hình minh họa", "description": "", "points": 3},
    {"name": "Trình bày", "description": "", "points": 3},
]


def create_assignment(client, headers, rubric=RUBRIC):
    response = client.post("/api/classroom/assignments", json={
        "title": "Báo cáo động cơ 4 kì", "description": "Nộp báo cáo", "rubric": rubric,
    }, headers=headers["teacher"])
    assert response.status_code == 201
    return response.json()


def test_rubric_score_uses_the_level_fraction_of_each_criterion():
    assert rubric_score(RUBRIC, [3, 3, 3]) == 10
    assert rubric_score(RUBRIC, [3, 1, 2]) == 4 + 1.5 + 2.25
    assert rubric_score(RUBRIC, [0, 0, 0]) == 0


def test_teacher_grades_by_rubric_and_the_student_sees_it_next_to_their_own_rating(api):
    client, Session, identities, headers = api
    assign_teacher_classes(Session, "11A1")
    assignment = create_assignment(client, headers)
    assert assignment["rubric_total"] == 10 and len(assignment["rubric"]) == 3

    url = f"/api/classroom/assignments/{assignment['id']}/submissions"
    bad = client.post(url, data={"content": "Bài", "self_assessment": json.dumps([3, 3])}, headers=headers["student"])
    assert bad.status_code == 422
    submitted = client.post(url, data={
        "content": "Bài làm", "self_assessment": json.dumps([3, 2, 2]), "self_assessment_note": "Em chưa chắc phần hình",
    }, headers=headers["student"])
    assert submitted.status_code == 201
    submission = submitted.json()
    assert submission["self_assessment_levels"] == [3, 2, 2]

    grade_url = f"/api/classroom/submissions/{submission['id']}/grade"
    assert client.patch(grade_url, json={"rubric_levels": [3, 9, 1]}, headers=headers["teacher"]).status_code == 422
    assert client.patch(grade_url, json={"rubric_levels": [3, 1, 2]}, headers=headers["student"]).status_code == 403
    graded = client.patch(grade_url, json={"rubric_levels": [3, 1, 2], "score": 99, "feedback": "Bổ sung hình kì nén"},
                          headers=headers["teacher"])
    assert graded.status_code == 200
    assert graded.json()["score"] == 7.75  # computed from the levels; the score sent is ignored

    mine = client.get("/api/classroom/my-submissions", headers=headers["student"]).json()
    assert mine[0]["rubric_levels"] == [3, 1, 2] and mine[0]["self_assessment_levels"] == [3, 2, 2]
    assert client.get("/api/classroom/my-submissions", headers=headers["other"]).json() == []


def test_assignment_without_rubric_keeps_a_plain_score(api):
    client, Session, _, headers = api
    assign_teacher_classes(Session, "11A1")
    assignment = create_assignment(client, headers, rubric=None)
    assert assignment["rubric"] is None and assignment["rubric_total"] is None
    url = f"/api/classroom/assignments/{assignment['id']}/submissions"
    assert client.post(url, data={"content": "Bài", "self_assessment": "[1]"}, headers=headers["student"]).status_code == 422
    submission = client.post(url, data={"content": "Bài"}, headers=headers["student"]).json()
    graded = client.patch(f"/api/classroom/submissions/{submission['id']}/grade", json={"score": 8.5},
                          headers=headers["teacher"])
    assert graded.json()["score"] == 8.5
    with Session() as db:
        assert db.query(AssignmentSubmission).one().rubric_levels is None


def test_self_assessment_of_lesson_objectives_reaches_the_class_report(api):
    client, Session, identities, headers = api
    assign_teacher_classes(Session, "11A1")
    url = f"/api/assessment/lessons/{LESSON}/self-assessment"
    assert client.get(url, headers=headers["student"]).json() is None
    assert client.post(url, json={"ratings": [{"objective": "Mục tiêu", "level": 5}]},
                       headers=headers["student"]).status_code == 422
    assert client.post("/api/assessment/lessons/999999/self-assessment", json={
        "ratings": [{"objective": "Mục tiêu", "level": 1}]}, headers=headers["student"]).status_code == 404

    client.post(url, json={"ratings": [{"objective": "Nêu vai trò cơ khí chế tạo", "level": 0}]}, headers=headers["student"])
    saved = client.post(url, json={
        "ratings": [
            {"objective": "Nêu vai trò cơ khí chế tạo", "level": 1},
            {"objective": "Mô tả các bước chế tạo", "level": 0},
        ],
        "note": "Em chưa hiểu bước lắp ráp, gọi em 0912345678",
    }, headers=headers["student"])
    assert saved.status_code == 201
    assert "0912345678" not in saved.json()["note"]
    assert client.get(url, headers=headers["student"]).json()["ratings"][1]["level"] == 0

    report = client.get("/api/learning/teacher/report", headers=headers["teacher"]).json()
    flags = report["self_assessment_flags"]
    # Only the latest rating counts: the first objective is no longer flagged
    assert [flag["objective"] for flag in flags] == ["Mô tả các bước chế tạo"]
    row = next(item for item in report["students"] if item["student_id"] == identities["student"])
    assert row["objectives_need_support"] == 1
    csv_text = client.get("/api/learning/teacher/report.csv", headers=headers["teacher"]).text
    assert "Mục tiêu tự đánh giá chưa vững" in csv_text

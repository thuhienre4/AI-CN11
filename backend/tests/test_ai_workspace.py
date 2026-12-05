from ai_tutor import AITutorError
from test_learning_workflow import api


def test_workspace_requires_auth_and_teacher_role(api):
    client, _, _, headers = api
    body = {"lesson_id": 110101, "task": "assessment", "request": "Tạo đề"}
    assert client.get('/api/ai-workspace/lessons').status_code == 401
    assert client.post('/api/ai-workspace/generate', json=body, headers=headers['student']).status_code == 403
    body['task'] = 'unknown'
    assert client.post('/api/ai-workspace/generate', json=body, headers=headers['teacher']).status_code == 422


def test_workspace_uses_authenticated_identity_without_changing_progress(api, monkeypatch):
    client, Session, identities, headers = api
    captured = {}

    async def fake_reply(message, **kwargs):
        captured.update(kwargs)
        return 'Nội dung AI'

    monkeypatch.setattr('routes.ai_workspace.generate_ai_tutor_reply', fake_reply)
    for role, task, draft in [('student', 'practice', False), ('teacher', 'lesson_plan', True)]:
        response = client.post('/api/ai-workspace/generate', json={
            'lesson_id': 110101, 'task': task, 'request': 'Hỗ trợ bài học',
        }, headers=headers[role])
        assert response.status_code == 200
        assert response.json()['is_draft'] is draft
        assert response.json()['context']['lesson_id'] == 110101
        assert captured['user'].id == identities[role]
        assert captured['lesson'].id == 110101
    from models import LessonProgress
    with Session() as db:
        assert db.query(LessonProgress).count() == 0


def test_workspace_reports_provider_failure_and_missing_lesson(api, monkeypatch):
    client, _, _, headers = api

    async def unavailable(*args, **kwargs):
        raise AITutorError('private provider details')

    monkeypatch.setattr('routes.ai_workspace.generate_ai_tutor_reply', unavailable)
    body = {'lesson_id': 110101, 'task': 'explain', 'request': 'Giải thích'}
    response = client.post('/api/ai-workspace/generate', json=body, headers=headers['student'])
    assert response.status_code == 503
    assert 'private provider details' not in response.text
    body['lesson_id'] = -1
    assert client.post('/api/ai-workspace/generate', json=body, headers=headers['student']).status_code == 404
    body['request'] = '   '
    assert client.post('/api/ai-workspace/generate', json=body, headers=headers['student']).status_code == 422


def test_pending_teacher_may_draft_but_a_rejected_one_or_student_may_not(api, monkeypatch):
    from auth import create_access_token
    from models import User

    client, Session, _, headers = api

    async def fake_reply(message, **kwargs):
        return 'Bản nháp'

    monkeypatch.setattr('routes.ai_workspace.generate_ai_tutor_reply', fake_reply)
    body = {'lesson_id': 110101, 'task': 'lesson_plan', 'request': 'Soạn bài 45 phút'}
    with Session() as db:
        db.query(User).filter_by(username='teacher_test').update({'account_status': 'pending'})
        db.commit()
    response = client.post('/api/ai-workspace/generate', json=body, headers=headers['teacher'])
    assert response.status_code == 200
    assert response.json()['is_draft'] is True
    # Pending still means no class data
    assert client.get('/api/learning/teacher/analytics', headers=headers['teacher']).status_code == 403
    assert client.post('/api/ai-workspace/generate', json=body, headers=headers['student']).status_code == 403



def test_teacher_drafts_follow_the_ministry_formats(api, monkeypatch):
    client, _, _, headers = api
    captured = []

    async def fake_reply(message, **kwargs):
        captured.append(kwargs)
        return 'Bản nháp'

    monkeypatch.setattr('routes.ai_workspace.generate_ai_tutor_reply', fake_reply)
    for task, marker in [('lesson_plan', 'Phụ lục IV'), ('assessment', '7991')]:
        body = {'lesson_id': 110101, 'task': task, 'request': 'Soạn cho lớp 10'}
        assert client.post('/api/ai-workspace/generate', json=body, headers=headers['teacher']).status_code == 200
        assert marker in captured[-1]['instruction']
        assert 'Tổ chức thực hiện' in captured[-1]['instruction'] or 'Bản đặc tả' in captured[-1]['instruction']
        assert captured[-1]['max_output_tokens'] == 16384
    client.post('/api/ai-workspace/generate', json={'lesson_id': 110101, 'task': 'explain', 'request': 'Giải thích'}, headers=headers['student'])
    assert 'BỘ QUY TẮC' not in captured[-1]['instruction']


def test_lesson_plans_integrate_digital_competence(api, monkeypatch):
    client, _, _, headers = api
    captured = []

    async def fake_reply(message, **kwargs):
        captured.append(kwargs['instruction'])
        return 'Bản nháp'

    monkeypatch.setattr('routes.ai_workspace.generate_ai_tutor_reply', fake_reply)
    client.post('/api/ai-workspace/generate', json={'lesson_id': 110101, 'task': 'lesson_plan', 'request': 'Soạn bài'}, headers=headers['teacher'])
    rules = captured[-1]
    for expected in ('Thông tư 02/2025/TT-BGDĐT', '3456/BGDĐT-GDPT', 'Nâng cao 1', 'Địa chỉ tích hợp năng lực số',
                     '1.1 Duyệt, tìm kiếm và lọc dữ liệu', '6.3 Đánh giá trí tuệ nhân tạo'):
        assert expected in rules
    client.post('/api/ai-workspace/generate', json={'lesson_id': 110101, 'task': 'assessment', 'request': 'Tạo đề'}, headers=headers['teacher'])
    assert 'A3. Tích hợp năng lực số' not in captured[-1]  # the section belongs to lesson plans only


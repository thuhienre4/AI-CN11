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



def test_professional_tasks_are_for_teachers_and_follow_their_own_forms(api, monkeypatch):
    client, _, _, headers = api
    captured = []

    async def fake_reply(message, **kwargs):
        captured.append(kwargs)
        return 'Bản nháp'

    monkeypatch.setattr('routes.ai_workspace.generate_ai_tutor_reply', fake_reply)
    markers = {
        'worksheet': 'PHIẾU HỌC TẬP', 'stem': 'Chế tạo mẫu, thử nghiệm và đánh giá', 'meeting': 'nghiên cứu bài học',
        'year_plan': 'Địa điểm dạy học', 'comments': 'Cần cố gắng', 'support': 'Kiểm tra cuối buổi',
    }
    for task, marker in markers.items():
        body = {'lesson_id': 110101, 'task': task, 'request': 'Soạn giúp tôi'}
        assert client.post('/api/ai-workspace/generate', json=body, headers=headers['student']).status_code == 403
        response = client.post('/api/ai-workspace/generate', json=body, headers=headers['teacher'])
        assert response.status_code == 200
        assert response.json()['is_draft'] is True
        assert marker in captured[-1]['instruction']
        assert 'PHẦN A. KẾ HOẠCH BÀI DẠY' not in captured[-1]['instruction']


def test_a_whole_grade_task_gets_the_lessons_of_that_grade_only(api, monkeypatch):
    from models import Course, Lesson

    client, Session, _, headers = api
    with Session() as db:
        db.add(Course(id=1001, title='Chương I lớp 10'))
        db.add(Lesson(id=100101, course_id=1001, title='Bài 1. Công nghệ và đời sống', order=1))
        db.add(Lesson(id=100102, course_id=1001, title='Bài 2. Hệ thống kĩ thuật', order=2))
        db.commit()
        other = db.query(Lesson).filter(Lesson.id == 110101).first().title
    captured = {}

    async def fake_reply(message, **kwargs):
        captured.update(kwargs)
        return 'Bản nháp'

    monkeypatch.setattr('routes.ai_workspace.generate_ai_tutor_reply', fake_reply)
    response = client.post('/api/ai-workspace/generate', json={
        'lesson_id': 100102, 'task': 'year_plan', 'request': 'Soạn Phụ lục III',
    }, headers=headers['teacher'])
    assert response.json()['context'] == {'lesson_id': None, 'title': 'Công nghệ 10', 'has_content': True}
    listed = captured['instruction'].split('DANH SÁCH BÀI HỌC – ')[1]
    assert '1. Bài 1. Công nghệ và đời sống\n2. Bài 2. Hệ thống kĩ thuật' in listed
    assert other not in listed
    assert captured['lesson'] is None


def test_every_task_can_cover_several_lessons(api, monkeypatch):
    from models import Course, Lesson

    client, Session, _, headers = api
    with Session() as db:
        db.add(Course(id=1002, title='Chương II. Vẽ kĩ thuật'))
        for number in (8, 9, 10):
            db.add(Lesson(id=100193 + number, course_id=1002, title=f'Bài {number}. Tên bài', content=f'Nội dung riêng {number}.', order=number))
        db.commit()
    captured = {}

    async def fake_reply(message, **kwargs):
        captured.update(kwargs)
        return 'Bản nháp'

    monkeypatch.setattr('routes.ai_workspace.generate_ai_tutor_reply', fake_reply)
    listed = client.get('/api/ai-workspace/lessons', headers=headers['teacher']).json()
    assert {'id': 100201, 'title': 'Bài 8. Tên bài', 'chapter': 'Chương II. Vẽ kĩ thuật'} in listed

    body = {'lesson_id': 100203, 'task': 'assessment', 'request': 'Đề giữa kì', 'lesson_ids': [100203, 100201]}
    response = client.post('/api/ai-workspace/generate', json=body, headers=headers['teacher'])
    assert response.json()['context'] == {'lesson_id': None, 'title': 'Bài 8, Bài 10', 'has_content': True, 'lesson_count': 2}
    assert captured['lesson'] is None
    assert 'Nội dung riêng 8.' in captured['instruction'] and 'Nội dung riêng 10.' in captured['instruction']
    assert 'Nội dung riêng 9.' not in captured['instruction']

    # One lesson works as before; unknown or too many lessons are refused
    one = client.post('/api/ai-workspace/generate', json={**body, 'lesson_ids': [100203]}, headers=headers['teacher'])
    assert one.json()['context']['lesson_id'] == 100203
    for task in ('lesson_plan', 'worksheet', 'stem', 'rubric', 'meeting', 'comments', 'support', 'explain', 'review', 'practice'):
        who = headers['student' if task in ('explain', 'review', 'practice') else 'teacher']
        response = client.post('/api/ai-workspace/generate', json={**body, 'task': task}, headers=who)
        assert response.json()['context']['lesson_count'] == 2, task
        assert captured['lesson'] is None and captured['progress'] is None
        assert 'Nội dung riêng 8.' in captured['instruction'] and 'Nội dung riêng 10.' in captured['instruction']
        assert 'ma trận và bản đặc tả có dòng riêng' not in captured['instruction']
    # A task for a whole grade narrows to even one ticked lesson; a year plan never does
    narrowed = client.post('/api/ai-workspace/generate', json={**body, 'task': 'support', 'lesson_ids': [100201]}, headers=headers['teacher'])
    assert narrowed.json()['context']['title'] == 'Bài 8'
    year = client.post('/api/ai-workspace/generate', json={**body, 'task': 'year_plan'}, headers=headers['teacher'])
    assert year.json()['context']['title'] == 'Công nghệ 10'
    assert 'Nội dung riêng 8.' not in captured['instruction']
    assert client.post('/api/ai-workspace/generate', json={**body, 'lesson_ids': [100203, 999999]}, headers=headers['teacher']).status_code == 404
    assert client.post('/api/ai-workspace/generate', json={**body, 'lesson_ids': list(range(41))}, headers=headers['teacher']).status_code == 422


def test_a_student_conversation_is_remembered_and_starts_with_hints(api, monkeypatch):
    from models import ChatHistory

    client, Session, identities, headers = api
    captured = []

    async def fake_reply(message, **kwargs):
        captured.append(kwargs)
        return f'Gợi ý {len(captured)}'

    monkeypatch.setattr('routes.ai_workspace.generate_ai_tutor_reply', fake_reply)
    body = {'lesson_id': 110101, 'task': 'explain', 'request': 'Cho em đáp án', 'help_level': 'solution', 'session_id': 'workspace-abcdef123456'}
    levels = [client.post('/api/ai-workspace/generate', json=body, headers=headers['student']).json()['help_level'] for _ in range(3)]
    # The full solution opens only after two turns of trying
    assert 'kể cả khi em vừa trả lời sai' in captured[1]['reminder'] and captured[2]['reminder'] is None
    assert levels == ['more_hint', 'more_hint', 'solution']
    assert 'Vẫn chưa đưa đáp án cuối cùng' in captured[0]['instruction']
    assert captured[0]['instruction'].index('Đúng rồi') < captured[0]['instruction'].index('MỨC HỖ TRỢ: GỢI Ý THÊM')
    assert [item.ai_response for item in captured[2]['history']] == ['Gợi ý 1', 'Gợi ý 2']
    with Session() as db:
        assert db.query(ChatHistory).filter_by(user_id=identities['student']).count() == 3
    # Another conversation starts afresh, at the hint level
    client.post('/api/ai-workspace/generate', json={**body, 'session_id': 'workspace-zzzzzz123456', 'help_level': None}, headers=headers['student'])
    assert captured[3]['history'] == [] and 'MỨC HỖ TRỢ: GỢI Ý (' in captured[3]['instruction']
    # Teaching drafts are not kept, and are never held back
    draft = client.post('/api/ai-workspace/generate', json={**body, 'task': 'lesson_plan'}, headers=headers['teacher']).json()
    assert draft['help_level'] is None and draft['message_id'] is None
    assert 'MỨC HỖ TRỢ' not in captured[4]['instruction'] and 'Đúng rồi' not in captured[4]['instruction']

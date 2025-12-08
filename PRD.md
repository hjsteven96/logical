# 1. 시스템 개요

## 1.1 목적

학원 운영 전반(오프라인/온라인 수업, 출결/숙제/진도/시험, 일정/보강, 리포트/알림)을 웹 시스템으로 통합해 효율화한다. 기존 엑셀 로직(출결 색상, O/X/- 숙제)을 데이터 모델로 표준화하고 여러 역할(슈퍼/선생/상담)이 동시에 사용 가능한 환경을 제공한다.

## 1.2 대상 사용자(역할)

-   **슈퍼 어드민**: 시스템/계정/권한/템플릿/환경 전반 관리
-   **선생님**: 오프라인(케어링/실전) / 온라인(로직) 또는 겸임
-   **상담(운영 스태프)**: 학생·일정 변경/보강/공지·현황 관리

---

# 2. 권한 모델

## 2.1 공통 원칙

-   인증 필수. 비밀번호 해시 저장.
-   API 레벨에서 역할 기반 접근 제어(RBAC) 강제.
-   모든 변경사항은 감사 로그 남김(누가/언제/무엇을).

## 2.2 권한 요약

-   **슈퍼 어드민**

    -   전체 데이터 CRUD, 템플릿/과정/강의실/근무표/계정 관리

-   **선생님(공통)**

    -   **자신의 학생/세션** 범위 내 조회/입력/수정
    -   오프라인: 출결, 케어링/실전 체크리스트, 실전 시험 결과
    -   온라인: 로직 테스트 출결, LogicTestResult, 학부모 레포트 작성

-   **상담**

    -   학생 등록/수정, 수강/시간표 변경, 결석/보강(AbsenceCase), 공지/알림, 현황 조회

---

# 3. 도메인 모델(요약)

## 3.1 사람/계정

-   **User**: id, role(SUPER/TEACHER/STAFF), name, email, isActive
-   **Teacher**(옵션 분리 또는 User 확장): isOffline, isOnline, 연락처
-   **Staff**(상담/운영/슈퍼 식별은 User.role로 처리 가능)
-   **Student**: id, name, **gradeNumber(1~12)**, school?, phoneLast4(태블릿 출결), status(재원/휴원/퇴원), isActive
-   **Parent**: id, name, contact, channelId(카카오/채널톡)
-   **TeacherStudent**: teacherId ↔ studentId (담당 매핑, many-to-many)
-   **ChannelAccount**: ownerType(Student/Parent), ownerId, channelType(kakao/channelTalk), channelUserId

## 3.2 과정/수업/일정

-   **Course**: id, name, subject(수학), targetGrades(범위), totalUnits, materials
-   **LessonUnit**: id, courseId, order, title, difficulty, videoUrl?, bookRange
-   **Enrollment**: studentId ↔ courseId, 기간/상태
-   **StudentScheduleRule**: 요일/시간/유형(케어링/실전/로직/온라인), 유효기간
-   **RoomType**: 규모/정원/필요 교사 수
-   **Room**: id, name, roomTypeId
-   **Session**: id, date, start/end, classType(CARING/PRACTICAL_TEST/LOGIC_TEST/ONLINE), roomId?, status(예정/종료/취소), zoomLink?
-   **TeacherShift**: teacherId, date, start/end, shiftType
-   **SessionTeacher**: sessionId, teacherId, role(메인/보조)

## 3.3 출결/결석/일정변경

-   **AttendanceRecord**: studentId, sessionId, status(출석/지각/결석/변경예정), checkTime, source(태블릿/선생/자동)
-   **ScheduleChangeRequest**: studentId, fromSessionId, toSessionId, reason, status(요청/승인/거절)
-   **AbsenceCase**: studentId, sessionId, status, notes, staffId

## 3.4 숙제/진도

-   **HomeworkPlan**: studentId, weekId(ISO week or custom), createdAt, totalLines
-   **HomeworkItem**: planId, date, type(영상/바인더/연산/쎈…), lessonUnitRef, order
-   **HomeworkSubmission**: studentId, homeworkItemId, submittedAt, channel, fileUrl, verified
-   **LessonProgress**: studentId, lessonUnitId, phase(미수강/영상완료/바인더완료/풀이완료…)

## 3.5 시험/체크리스트

-   **TestTemplate**: 실전/로직 시험 템플릿 정의
-   **TestPaper**: sessionId, studentId, templateId, status
-   **TestResult**: testPaperId, correct/total, difficulty, sectionScores?
-   **LogicTestResult**: sessionId, studentId, homeworkCompletedCount, homeworkTotalCount, summaryText(2줄), attendance?
-   **ChecklistTemplate**: 유형별 체크 항목 정의
-   **ChecklistResponse**: templateId, sessionId, teacherId, 항목값

## 3.6 리포트/공지/평가

-   **ParentReport**: studentId, weekId, 출결률/숙제율/진도요약/상세/teacherId, sentAt?
-   **NotificationTemplate**: 알림 텍스트/채널/변수
-   **NotificationLog**: templateId, target(Student/Parent), channel, sentAt, status, payload
-   **Feedback**: teacherId, studentId, date, content, visibility
-   **TeacherEvaluation / TeacherAward**: 월간 평가/시상

> **엑셀 로직 대응(월간 표)**
> 엑셀의 “색(출석/지각/결석) + O/X/-”는 Session/AttendanceRecord/Homework\* 모델로 구조화.
> 단일 과목(수학) 기준이라도 Course/LessonUnit/Progress는 유지(확장 대비).

---

# 4. 기능 요구사항

## 4.1 인증·권한

-   [FR-001] 이메일/비밀번호 로그인. 세션 발급.
-   [FR-002] 역할별 사이드바/메뉴 차등 노출.
-   [FR-003] 권한 없는 API 요청은 403.

## 4.2 학생 관리

-   [FR-010] (슈퍼/상담) 학생 등록/수정: **gradeNumber(1~12)** 필수, school?, phoneLast4?
-   [FR-011] (선생) 담당 학생만 조회/수정. TeacherStudent로 범위 제한.
-   [FR-012] (슈퍼/상담) 수강(Enrollment)·정규 시간표 규칙(StudentScheduleRule) 관리.
-   [FR-013] 학생 상세 탭: 기본/출결/숙제/진도/테스트/레포트/피드백.

## 4.3 수업·시간표·출결

-   [FR-020] (슈퍼) Session CRUD, classType 구분.
-   [FR-021] RoomType/Room/TeacherShift 제약 검증(정원/교사 수).
-   [FR-022] SessionTeacher 배치: 1차 수동, 추후 추천 알고리즘([AUTO-004]).
-   [FR-023] 오프라인 출결: 태블릿(휴대폰 뒷자리) 1차 + 선생 확인 후 AttendanceRecord 저장.
-   [FR-024] 온라인 출결(로직): 온라인 선생 직접 AttendanceRecord 입력.
-   [FR-025] (상담) 출결 정정 가능, 변경 이력 로그 필수.

## 4.4 결석·보강·일정변경

-   [FR-030] (상담) AbsenceCase 생성/관리(사유/처리).
-   [FR-031] ScheduleChangeRequest 생성/승인/거절, 승인 시 예약·출결 자동 반영.
-   [FR-032] 월간/주간 캘린더에서 보강/대체 세션 배정 UI 제공.

## 4.5 숙제 스케줄·제출·완료율

-   [FR-040] (온라인/슈퍼) HomeworkPlan 생성: 주차 단위, 복붙→줄 분해 입력 지원.
-   [FR-041] HomeworkItem: 날짜, 유형, LessonUnit/교재 범위 연결.
-   [FR-042] 카카오/채널톡 제출물 → HomeworkSubmission 수동 매핑(파일/메시지 링크).
-   [FR-043] 매일 09:00 전일 미제출 목록 계산([AUTO-001]).
-   [FR-044] 숙제 완료율 = 완료 HomeworkItem 수 / 전체 HomeworkItem 수.
-   [FR-045] 완료율은 LogicTestResult·ParentReport에 자동 반영 가능.

## 4.6 진도

-   [FR-050] LessonProgress로 단위강(영상/바인더/풀이) 단계 관리.
-   [FR-051] 완강률 = 완료 LessonUnit 수 / Course.totalUnits.
-   [FR-052] (선생) 수업 중 진도 갱신(예: 19~21강 완료).

## 4.7 시험(실전/로직)·체크리스트

-   [FR-060] (슈퍼) TestTemplate CRUD.
-   [FR-061] PRACTICAL_TEST 세션 ↔ 템플릿 연결.
-   [FR-062] TestPaper 발행, 시험 후 TestResult 입력(정답/총문항/난이도).
-   [FR-063] 결과는 학생 상세/대시보드/레포트에서 조회.
-   [FR-070] 로직 테스트(온라인): Session.zoomLink 저장, 채널 전송 가능 포맷.
-   [FR-071] LogicTestResult: 출결, 숙제 완료율(완료줄/전체줄), 2줄 요약.
-   [FR-072] ChecklistTemplate/Response로 케어링/실전/로직 체크리스트 기록.

## 4.8 리포트·공지·평가

-   [FR-080] ParentReport 초안 자동 생성(주차별: 출결/숙제/진도/시험 집계) → 선생 검토/수정/발송([AUTO-002]).
-   [FR-081] NotificationTemplate/Log로 알림 전송(카카오/채널톡), 결과 로깅.
-   [FR-082] Feedback(교사→학생) 작성/열람.
-   [FR-083] 교사 평가/시상(월간) 관리(선택적 1차 범위).

---

# 5. 화면/메뉴(역할별)

## 5.1 슈퍼 어드민

대시보드 / 학생 / 수업·시간표(캘린더·출결·결석/보강) / 숙제·진도 / 테스트·체크리스트 / 리포트·공지 / 강의실·근무 / 평가·피드백 / 설정(과정·템플릿·계정·환경)

## 5.2 선생님

내 대시보드(오늘 할 일) / 내 수업(캘린더·출결/로직) / 내 학생 / 숙제·진도(내 학생) / 테스트·체크리스트 / 리포트(작성/내 발송)

> 오프라인 전용: 로직 메뉴 숨김 / 온라인 전용: 실전·케어링 메뉴 숨김

## 5.3 상담

상담 대시보드 / 학생 관리(일정/수강/변경) / 수업 캘린더 / 출결 현황·결석/보강 / 숙제·진도 조회 / 테스트·체크리스트 조회 / 리포트·공지(발송) / 강의실·근무 조회 / 평가·피드백 조회

---

# 6. 통계/지표(엑셀 대응)

-   **월간 표(전체 학생×날짜)**: 엑셀 형태의 테이블 UI 제공
-   **숙제 제출 일수**: 해당 기간 `HomeworkSubmission(또는 완료 표기)` 개수
-   **숙제 제출율**: 기간 내 `완료 / (숙제 있는 항목)`

    -   기준일 선택 가능(기본: 오늘)

-   **출석률**: (출석+지각) / (출석+지각+결석)
-   **지각률**: 지각 / (출석+지각)
-   **주간 숙제 완료율**: 주 범위(월~일) 내 완료/전체
-   **월 전체 숙제 완료율**(권장): 월 내 완료/월 전체 숙제 있는 항목
-   **진도 완강률**: 완료 LessonUnit 수 / 전체 단원 수
-   **시험 성취도**: TestResult 집계(정답률/난이도/영역별)

---

# 7. 자동화

-   [AUTO-001] 매일 09:00 전일 미제출 숙제 목록 계산(대시보드 위젯/알림 옵션)
-   [AUTO-002] 로직 테스트 종료 후 해당 주 ParentReport 초안 자동 생성
-   [AUTO-003] StudentScheduleRule 기반 주/월 Session 예약 제안/자동 생성
-   [AUTO-004] RoomType 정원/필요교사·TeacherShift 기반 SessionTeacher 추천(규칙 기반 1차)

---

# 8. 데이터 모델 핵심(Prisma 관점 요약)

-   `User(id, role, name, email, isActive, passwordHash)`
-   `Student(id, name, **gradeNumber(1~12)**, school?, phoneLast4?, status, isActive)`
-   `TeacherStudent(teacherId, studentId)@unique`
-   `Course / LessonUnit / Enrollment`
-   `StudentScheduleRule`
-   `RoomType / Room`
-   `Session(id, date, start/end, classType, roomId?, status, zoomLink?)`
-   `TeacherShift / SessionTeacher`
-   `AttendanceRecord(studentId, sessionId, status, checkTime, source)`
-   `HomeworkPlan / HomeworkItem / HomeworkSubmission`
-   `LessonProgress(studentId, lessonUnitId, phase)`
-   `TestTemplate / TestPaper / TestResult / LogicTestResult`
-   `ChecklistTemplate / ChecklistResponse`
-   `ParentReport / NotificationTemplate / NotificationLog`
-   `Feedback / TeacherEvaluation / TeacherAward`
-   `AuditLog(entity, entityId, userId, action, diff, at)` ※ 모든 변경 기록

> **학년 표기 규칙**: DB는 `gradeNumber(1~12)`만 저장.
> UI는 매핑으로 노출(1~6=초1~초6, 7~9=중1~중3, 10~12=고1~고3).

---

# 9. 비기능 요구사항

-   [NFR-001] 웹 관리자/교사용 UI(추후 학부모/학생 포털 확장 고려)
-   [NFR-002] 페이지 조회 응답 1~3초 목표(페이지네이션 기본)
-   [NFR-003] 모든 변경사항 감사 로그 저장
-   [NFR-004] 외부 연동 고려(카카오/채널톡/시험 시스템 등) 위한 외부ID 필드 확장성
-   [NFR-005] 보안: 세션 보호, CSRF/SSR 보호, 비밀번호 해시, 역할 기반 접근 제어

*

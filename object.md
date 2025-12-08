전체 구조를 **다시 정리해서 하나의 도메인 모델**로 통합해볼게.
핵심: “선생님 = 오프라인/온라인 두 종류”를 중심에 두고 나머지 오브젝트랑 관계를 정리.

---

## 0. 최상위 오브젝트 그룹

1. 사람/역할

    - `Student` (학생)
    - `Parent` (학부모)
    - `Teacher` (선생님: 오프라인/온라인 구분)
    - `Staff` (상담실/관리자/슈퍼어드민)

2. 수업/일정

    - `Course` (과정/강좌)
    - `LessonUnit` (강 단위 진도)
    - `Session` (수업 세션: 날짜+시간+유형+강의실/온라인)
    - `StudentScheduleRule` (학생 정규 시간표 규칙)
    - `Enrollment` (수강 등록)
    - `ScheduleChangeRequest` (시간 변경/보강 요청)

3. 강의실/근무

    - `Room`, `RoomType` (강의실/타입)
    - `TeacherShift` (선생 근무표)
    - `SessionTeacher` (세션별 선생 배치)

4. 출결/숙제/진도

    - `AttendanceRecord` (출결 기록)
    - `HomeworkPlan` (주간 숙제 스케줄표)
    - `HomeworkItem` (숙제 한 줄)
    - `HomeworkSubmission` (숙제 제출)
    - `LessonProgress` (강 단위 학생 진도)

5. 테스트/체크리스트

    - `TestTemplate` (실전/로직 시험 템플릿)
    - `TestPaper` (학생별 시험지 인스턴스)
    - `TestResult` (실전 테스트 결과)
    - `LogicTestResult` (로직 테스트 요약+숙제완료율)
    - `ChecklistTemplate`
    - `ChecklistResponse`

6. 리포트/커뮤니케이션/결석

    - `ParentReport` (학부모 레포트)
    - `NotificationTemplate`
    - `NotificationLog`
    - `ChannelAccount` (카톡/채널톡 계정 매핑)
    - `AbsenceCase` (결석 관리 티켓)

7. 평가/피드백

    - `Feedback` (선생 피드백)
    - `TeacherEvaluation` (학생→선생 익명 평가)
    - `TeacherAward` (선생 시상 기록)

---

## 1. 사람/역할

### 1-1. `Student` (학생)

**역할**

-   출결, 숙제, 진도, 테스트, 레포트 모든 데이터의 중심 키.

**주요 필드**

-   id, 이름, 학교, 학년
-   휴대전화 뒷번호(태블릿 출결용)
-   상태(재원/휴원/퇴원)

**관계**

-   1 — N `Enrollment`
-   1 — N `StudentScheduleRule`
-   1 — N `AttendanceRecord`
-   1 — N `HomeworkPlan` / `HomeworkSubmission`
-   1 — N `LessonProgress`
-   1 — N `TestResult` / `LogicTestResult`
-   1 — N `ParentReport`
-   1 — N `Feedback` (선생→학생)
-   1 — N `TeacherEvaluation` (학생→선생, 익명 처리)

---

### 1-2. `Parent` (학부모)

**역할**

-   상담/공지/레포트 수신 대상.

**관계**

-   1 — N `Student`
-   1 — N `ParentReport`
-   1 — N `NotificationLog` (학부모 대상으로 날리는 알림)

---

### 1-3. `Teacher` (선생님: 오프라인/온라인 구분)

**역할**

-   오프라인: 케어링, 실전 테스트, 오프라인 출결, 체크리스트
-   온라인: 로직테스트, 온라인 출결, 숙제완료율 집계, 학부모 레포트 작성

**주요 필드**

-   id, 이름, 연락처
-   `isOffline: boolean`
-   `isOnline: boolean`
-   역할 태그(케어링/실전/로직 등)
-   활성 여부

**관계**

-   1 — N `TeacherShift`
-   1 — N `SessionTeacher`
-   1 — N `ChecklistResponse`
-   1 — N `ParentReport` (작성자, 주로 온라인 선생)
-   1 — N `Feedback`
-   1 — N `TeacherEvaluation` (평가 대상)
-   1 — N `TeacherAward`

**비즈니스 룰**

-   오프라인 Session(강의실 있는 세션) → `isOffline = true` 인 Teacher만 배치
-   로직 테스트 Session(온라인) → `isOnline = true` 인 Teacher만 배치

---

### 1-4. `Staff` (상담/관리자)

**역할**

-   시간 변경 처리, 결석 관리, 강의실/선생 배치, 템플릿 관리, 시상 최종 승인 등.

**관계**

-   1 — N `ScheduleChangeRequest` (승인자)
-   1 — N `AbsenceCase` (처리자)
-   1 — N `NotificationTemplate` (작성/관리자)

---

## 2. 수업/일정 영역

### 2-1. `Course` (과정/강좌)

**역할**

-   “수학2 개념반” 단위. 진도표, 영상, 교재 구조의 묶음.

**관계**

-   1 — N `LessonUnit`
-   1 — N `Enrollment`

---

### 2-2. `LessonUnit` (강 단위 진도)

**역할**

-   “19. 도함수의 활용(1)” 같은 한 강.

**관계**

-   `Course` 1 — N `LessonUnit`
-   `LessonUnit` 1 — N `HomeworkItem`
-   `LessonUnit` 1 — N `LessonProgress`

---

### 2-3. `Session` (수업 세션)

**역할**

-   실제 일정 단위: “11/14 19:00–22:00 케어링(오프라인)”
-   케어링/실전/로직/온라인 모두 공통 구조.

**주요 필드**

-   id, 날짜, 시작/종료 시간
-   `classType` (CARING / PRACTICAL_TEST / LOGIC_TEST / ONLINE_CLASS …)
-   `roomId` (오프라인인 경우만)
-   상태(예정/종료/취소)

**관계**

-   `Room` 1 — N `Session`
-   `Session` 1 — N `SessionTeacher`
-   `Session` 1 — N `AttendanceRecord`
-   `Session` 1 — N `ChecklistResponse`
-   `Session` 1 — N `TestPaper` / `LogicTestResult`

> 케어링/실전이 같은 날 섞이는 경우 →
> 같은 시간대에 `classType` 이 다른 `Session` 둘로 나누는 게 설계상 깔끔함.

---

### 2-4. `Enrollment` (수강 등록)

-   `Student` 1 — N `Enrollment`
-   `Course` 1 — N `Enrollment`

---

### 2-5. `StudentScheduleRule` (정규 시간표 규칙)

**역할**

-   “월/수 7–10시 오프라인, 토 로직 테스트 온라인” 같은 반복 패턴.

**관계**

-   `Student` 1 — N `StudentScheduleRule`
-   주 단위 스케줄 생성 시 `Session` 예약의 기준으로 사용.

---

### 2-6. `ScheduleChangeRequest` (시간 변경/보강 요청)

**역할**

-   급 결석 전화 → “이번 주 금요일로 옮겨주세요” 요청.

**관계**

-   `Student` 1 — N `ScheduleChangeRequest`
-   `Staff` 1 — N `ScheduleChangeRequest` (처리자)
-   기존/대체 `Session` 참조

---

## 3. 강의실/근무 영역

### 3-1. `Room` / `RoomType`

**역할**

-   대/중/소 강의실, 정원/필요 선생 수 관리.

**관계**

-   `RoomType` 1 — N `Room`
-   `Room` 1 — N `Session`

---

### 3-2. `TeacherShift` (선생 근무표)

**역할**

-   “11/14 19–22시 H선생 오프라인 케어링 근무”
-   “11/15 20–20:30 K선생 로직테스트 온라인” 등.

**관계**

-   `Teacher` 1 — N `TeacherShift`

---

### 3-3. `SessionTeacher` (세션별 선생 배치)

**역할**

-   특정 Session에 어떤 선생이 들어가는지.

**관계**

-   `Session` 1 — N `SessionTeacher`
-   `Teacher` 1 — N `SessionTeacher`

**비즈니스 룰**

-   RoomType별 학생 최대 인원 / 선생 최소 인원 기준으로
    `TeacherShift` + `SessionTeacher` 자동 배치.

---

## 4. 출결/숙제/진도

### 4-1. `AttendanceRecord` (출결)

**역할**

-   태블릿 출결 + 선생 출결 모두 포함.

**관계**

-   `Student` 1 — N `AttendanceRecord`
-   `Session` 1 — N `AttendanceRecord`

---

### 4-2. `HomeworkPlan` (주간 숙제표)

**역할**

-   “11월 3주차 숙제 스케줄표” 한 장.

**관계**

-   `Student` 1 — N `HomeworkPlan`
-   `HomeworkPlan` 1 — N `HomeworkItem`

---

### 4-3. `HomeworkItem` (숙제 한 줄)

**역할**

-   특정 날짜/유형의 숙제 단위.
    영상 수강 / 바인더 정리 / 연산T / 쎈 등.

**관계**

-   `HomeworkPlan` 1 — N `HomeworkItem`
-   1 — 0..1 `HomeworkSubmission`
-   0..1 — 1 `LessonUnit` (해당 강과 연결될 수 있음)

---

### 4-4. `HomeworkSubmission` (숙제 제출)

**역할**

-   채널톡/카톡으로 숙제 제출한 기록.

**관계**

-   `Student` 1 — N `HomeworkSubmission`
-   `HomeworkItem` 1 — 0..1 `HomeworkSubmission`

---

### 4-5. `LessonProgress` (강 단위 진도)

**역할**

-   각 LessonUnit에 대해 학생이 어디까지 했는지
    (영상/바인더/문제풀이 단계별 상태).

**관계**

-   `Student` 1 — N `LessonProgress`
-   `LessonUnit` 1 — N `LessonProgress`

---

## 5. 테스트/체크리스트

### 5-1. `TestTemplate` / `TestPaper` / `TestResult`

-   `TestTemplate`

    -   매쓰플랫 시험 템플릿: 난이도, 문항 구성, 교재/단원 정보.

-   `TestPaper`

    -   특정 Session에서 특정 학생에게 배정된 시험지 인스턴스.

-   `TestResult`

    -   정답수/총문항수, 정답률, 난이도 요약.

**관계**

-   `TestTemplate` 1 — N `TestPaper`
-   `Session` 1 — N `TestPaper`
-   `Student` 1 — N `TestPaper`
-   `TestPaper` 1 — 1 `TestResult`

---

### 5-2. `LogicTestResult`

**역할**

-   로직 테스트 결과 + 주간 숙제 완료율 요약 (2줄 요약 포함 가능).

**관계**

-   `Student` 1 — N `LogicTestResult`
-   `Session` 1 — N `LogicTestResult`
-   작성자는 주로 `isOnline = true` 인 Teacher

---

### 5-3. `ChecklistTemplate` / `ChecklistResponse`

-   `ChecklistTemplate`

    -   케어링/실전/로직용 체크리스트 항목 정의.

-   `ChecklistResponse`

    -   특정 Session에서 선생이 작성한 실제 체크 내용
    -   케어링 시 “학생별 질문 횟수”, “진행 상황” 등 포함.

**관계**

-   `ChecklistTemplate` 1 — N `ChecklistResponse`
-   `Session` 1 — N `ChecklistResponse`
-   `Teacher` 1 — N `ChecklistResponse`

---

## 6. 리포트/커뮤니케이션/결석

### 6-1. `ParentReport` (학부모 레포트)

**역할**

-   주차별 “2줄 요약 + 숙제 완료율 + 진도 + 상세내용” 메시지.

**관계**

-   `Student` 1 — N `ParentReport`
-   `Parent` 1 — N `ParentReport`
-   `Teacher` 1 — N `ParentReport` (작성자: 주로 온라인 선생)

> 내용 생성 시 데이터 소스:
>
> -   `AttendanceRecord` (출석률)
> -   `HomeworkPlan`/`HomeworkSubmission` (숙제 완료율)
> -   `LessonProgress` (완강률, 현재 강)
> -   `TestResult`, `LogicTestResult` (테스트 결과)

---

### 6-2. `NotificationTemplate` / `NotificationLog`

-   `NotificationTemplate`

    -   온라인 수업 하루 전 리마인드, 숙제 미제출 알림, 주간 로직 테스트 안내 등.

-   `NotificationLog`

    -   누구에게 어떤 템플릿으로 언제 발송했는지 기록.

**관계**

-   `NotificationTemplate` 1 — N `NotificationLog`
-   `Student` / `Parent` 1 — N `NotificationLog`

---

### 6-3. `ChannelAccount`

**역할**

-   Student/Parent ↔ 카카오/채널톡 계정 매핑.

---

### 6-4. `AbsenceCase` (결석 관리)

**역할**

-   급 결석 → 상담실 처리 → 보강/결석 확정까지 하나의 티켓.

**관계**

-   `Student` 1 — N `AbsenceCase`
-   `Staff` 1 — N `AbsenceCase`
-   기존/대체 `Session` 참조

---

## 7. “학생 대시보드”에서 한 번에 보는 관계

학생 한 명 기준으로 모아보면:

-   기본/등록: `Student`, `Enrollment`, `StudentScheduleRule`
-   출결/결석: `AttendanceRecord`, `AbsenceCase`
-   숙제: `HomeworkPlan` → `HomeworkItem` → `HomeworkSubmission`
-   진도: `LessonProgress` (현재 강, 완강률)
-   테스트: `TestResult`, `LogicTestResult`
-   커뮤니케이션: `ParentReport`, `NotificationLog`
-   피드백: `Feedback`

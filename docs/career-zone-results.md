# 커리어존 「내 취향 찾기」 선택 집계 안내

4층 커리어존의 활동 중 하나를 골라 보며 학과별 수업을 알아보는 체험입니다. 초대장에서 「아직 모르겠어요」를 누르면 3문항으로 바로 들어갑니다. 커리어존이나 도장판에서는 3문항과 7문항 중 하나를 고릅니다.

## 1. 추천 결과 읽기

| 구분 | 빠르게 3문항 | 자세히 7문항 |
|---|---|---|
| `mode` | `quick` | `full` |
| 활동 선택 | q1, q2, q5 | q1~q5 |
| 안내 전용 | 없음 | q6 통학, q7 추가 관심 분야 |
| 동점일 때 | 세 학과 중 본인이 첫 부스 선택 | 두 학과 중 본인이 첫 부스 선택 |
| 가능한 전체 응답 | 64가지 | 15,360가지 |
| 한 학과만 1위인 경우 | 각 학과 10가지씩 | 각 학과 2,490가지씩 |
| 공동 1위인 경우 | 24가지 | 5,400가지 |

활동 문항마다 네 학과가 보기로 한 번씩 등장합니다. 활동을 하나 고를 때마다 연결된 학과에 1점을 더합니다. 통학과 추가 관심 분야는 안내에만 씁니다. 예를 들어 q7에서 뷰티를 고르면 AI마케팅과의 콘텐츠 제작을 소개하고 학과별 점수는 그대로 유지합니다.

점수가 같으면 공동 1위 학과를 모두 보여 줍니다. 학생이 첫 부스를 직접 고른 뒤 결과와 도장을 저장합니다. 위 표의 경우의 수는 각 응답 조합을 한 번씩 세어 얻었습니다. 실제 학생이 어떤 학과를 좋아하는지는 별도로 확인해야 합니다.

| 학과 | 학과 코드 | 결과 화면에서 바로 여는 첫 체험 |
|---|---|---|
| ERP비즈니스과 | `erp` | 매점 계산하기 |
| AI마케팅과 | `marketing` | 광고 문구 고르기 |
| AI핀테크과 | `fintech` | 수상한 문자 찾기 |
| 카페비즈과 | `cafe` | 주문 음료 만들기 |

## 2. GA4에서 보기 선택과 완료 구분하기

- **보기별 선택 수**를 보려면 탐색의 자유 형식에서 이벤트 이름을 `tour_career_pick`으로 제한하고, 행에 `question_id`와 `choice_id`, 값에 이벤트 수를 둡니다.
- **학과별 완료 수**는 `tour_career_result`에서 행에 `dept`, 열에 `mode`를 둡니다. `leader_count`가 1인 경우와 2 이상인 경우를 나누면 단독 추천과 학생이 동점 학과 중 직접 고른 결과를 구분할 수 있습니다.
- **통학과 추가 관심 분야**는 7문항 완료 기록만 골라 `commute`와 `elsewhere`를 봅니다. 3문항에서는 둘 다 `none`입니다. 7문항의 q7에도 `none` 보기가 있습니다.
- **학과 소개로 이동한 횟수**는 `tour_game_cta`에서 `game_id`가 `career`인 기록을 봅니다. 답변 뒤에 뜨는 학과 소개 링크와 결과의 학과 소개 링크를 구분하세요. 투어 안에서 첫 게임을 열어 보는 동작과도 구별해야 합니다.

필요한 매개변수가 보이지 않으면 기존 맞춤 정의를 먼저 확인하고, 필요한 항목을 이벤트 범위로 등록합니다. 과거 자료를 읽을 때는 [이전 판 문항표](https://github.com/gunsan-gch/gunsan-gch-2027/blob/c9a2ec24f1fa2b036ab6877b2bec914fe4494422/docs/career-zone-results.md)를 참고하세요. 문항과 배점이 바뀌어 새 판은 `quiz_version`이 `v2`인 기록끼리 비교해야 합니다.

| 매개변수 | 뜻 | 값 |
|---|---|---|
| `quiz_version` | 문항과 배점의 판별값 | `v2` |
| `mode` | 문항 수 | `quick`, `full` |
| `question_id` | 질문 식별자 | `q1`~`q7` |
| `choice_id` | 고른 보기 | 아래 문항표 참고 |
| `dept` | 보기의 학과 또는 완료 후 정한 첫 부스 | 학과 코드 4종, q6·q7 선택 시 `none` |
| `leader_count` | 완료 시 최고점인 학과 수 | 1, 2, 3 |
| `repeat` | 같은 브라우저에서 이전에 완료한 기록이 있는지 | `yes`, `no` |
| `commute` | 완료 시 q6 응답 | `time`, `bus`, `unsure`, `none` |
| `elsewhere` | 완료 시 q7 응답 | `beauty`, `cooking`, `nursing`, `game_it`, `none` |

## 3. 이벤트와 네이버 애널리틱스 라벨

| 이벤트 | 주요 매개변수 | 네이버 이름과 라벨 | 기록 시점 |
|---|---|---|---|
| `tour_career_pick` | `quiz_version`, `mode`, `question_id`, `choice_id`, `dept`, `repeat` | `TourCareer`, `<question_id>_<choice_id>` | 문항별 보기 선택 |
| `tour_career_result` | `quiz_version`, `mode`, `dept`, `leader_count`, `commute`, `elsewhere`, `repeat` | `TourCareer`, `Result_<dept>` | 단독 1위 결과 확인 또는 동점 학과 중 선택 |
| `tour_game_start` | `game_id=career` | `TourGame`, `CareerStart` | 게임 창 열기 |
| `tour_game_complete` | `game_id=career`, `stars=3` | `TourGame`, `CareerDone` | 결과 표시 |
| `tour_game_cta` | `game_id=career`, `cta=dept_<학과 코드>`, `stage=answer` | `TourGame`, `CareerDept` | 답변 뒤 학과 소개 링크 클릭 |
| `tour_game_cta` | `game_id=career`, `cta=dept` | `TourGame`, `CareerDept` | 결과 화면의 학과 소개 링크 클릭 |

네이버에서는 이벤트 분석에서 `TourCareer`를 선택해 라벨별 횟수를 봅니다. 예를 들어 `q1_stock`은 축제 물품 수량 정리, `Result_erp`는 ERP비즈니스과로 정한 첫 부스입니다. 문항판과 문항 수, 동점 여부, 재참여 여부는 네이버 라벨에 포함되지 않습니다. 판이 바뀌기 전후의 기간을 분리해 집계하세요.

## 4. 해석과 개인정보

- 같은 기기를 여러 학생이 사용할 수 있고 한 학생도 여러 번 체험할 수 있습니다. 집계 단위는 선택과 완료 **횟수**입니다. 실제 지원자 수나 진학 의사로 해석하기 어렵습니다.
- 첫 참여 중 창을 닫으면 이미 고른 보기의 횟수만 남습니다. 끝까지 답해도 동점 화면에서 부스를 고르기 전에 닫으면 결과가 기록되지 않습니다.
- 이름·전화번호·학교명이나 자유 입력을 받지 않습니다. 개별 답변은 브라우저에 저장하지 않습니다. 기기에는 완료 표시 `gch-tour-career-done=1`, 첫 부스의 학과 코드 `gch-tour-story-pick`, 도장판의 공통 기록이 남습니다.
- 저장을 차단하거나 기록을 지운 경우 `repeat`가 `no`로 표시될 수 있습니다. 기존 완료 기록이 있어도 다시 체험할 수 있습니다. 분석 전송이 차단된 기기는 집계에서 빠집니다.
- 수업 이동은 [수업 사이트 이동 세션 제외 안내](class-route-exclusion.md)에 따라 경로 표시가 있는 세션을 따로 확인합니다.

## 5. 질문별 보기 목록

[문항과 답변](../tour/js/game-career.js)을 바꿀 때는 아래 표도 함께 갱신하세요. 저장소 최상위에서 `node tour/tools/check_career.cjs`를 실행하면 모든 응답 조합과 동점 처리, 첫 체험 연결을 검사할 수 있습니다.

### q1 · 축제를 준비한다면 어떤 일을 맡을래요?

| 보기 코드 | 화면에 나오는 말 | 학과 코드 | 네이버 라벨 |
|---|---|---|---|
| `stock` | 물품 수량 정리하기 | `erp` | `q1_stock` |
| `poster` | 홍보 포스터 만들기 | `marketing` | `q1_poster` |
| `payment` | 결제 오류 점검하기 | `fintech` | `q1_payment` |
| `tasting` | 시음 메뉴 개발하기 | `cafe` | `q1_tasting` |

### q2 · 친구의 부탁 중 가장 반가운 건?

| 보기 코드 | 화면에 나오는 말 | 학과 코드 | 네이버 라벨 |
|---|---|---|---|
| `video` | 짧은 영상 편집해 주기 | `marketing` | `q2_video` |
| `snack` | 간식 만들기 | `cafe` | `q2_snack` |
| `budget` | 모임 예산 짜기 | `erp` | `q2_budget` |
| `transfer` | 송금 내역 대조하기 | `fintech` | `q2_transfer` |

### q3 · 하루 동안 해 보고 싶은 일은?

| 보기 코드 | 화면에 나오는 말 | 학과 코드 | 네이버 라벨 |
|---|---|---|---|
| `bank` | 은행에서 금융 상품 설명하기 | `fintech` | `q3_bank` |
| `office` | 회사에서 경영 자료 정리하기 | `erp` | `q3_office` |
| `cafe_owner` | 카페에서 주문 음료 만들기 | `cafe` | `q3_cafe_owner` |
| `creator` | SNS에서 새 상품 소개하기 | `marketing` | `q3_creator` |

### q4 · 어떤 분야의 자격증에 도전해 볼래요?

| 보기 코드 | 화면에 나오는 말 | 학과 코드 | 네이버 라벨 |
|---|---|---|---|
| `barista` | 바리스타·제과제빵 | `cafe` | `q4_barista` |
| `finance_cert` | 금융·투자 | `fintech` | `q4_finance_cert` |
| `gtq` | 그래픽 디자인·영상 편집 | `marketing` | `q4_gtq` |
| `erp_cert` | 전산회계·ERP | `erp` | `q4_erp_cert` |

### q5 · 수업에서 가장 해 보고 싶은 체험은?

| 보기 코드 | 화면에 나오는 말 | 학과 코드 | 네이버 라벨 |
|---|---|---|---|
| `company` | 가상 회사 운영하기 | `erp` | `q5_company` |
| `ai_report` | AI 보고서 검토하기 | `fintech` | `q5_ai_report` |
| `ad_response` | 광고 반응 비교하기 | `marketing` | `q5_ad_response` |
| `store` | 카페 매장 운영하기 | `cafe` | `q5_store` |

### q6 · 통학할 때 무엇이 가장 궁금해요?

| 보기 코드 | 화면에 나오는 말 | 학과 코드 | 네이버 라벨 |
|---|---|---|---|
| `time` | 학교까지 걸리는 시간 | `none` | `q6_time` |
| `bus` | 버스 노선과 배차 간격 | `none` | `q6_bus` |
| `unsure` | 아직 모르겠어요 | `none` | `q6_unsure` |

### q7 · 그 밖에 관심 있는 분야가 있나요?

| 보기 코드 | 화면에 나오는 말 | 학과 코드 | 네이버 라벨 |
|---|---|---|---|
| `beauty` | 뷰티·메이크업 | `none` | `q7_beauty` |
| `cooking` | 조리·음식 | `none` | `q7_cooking` |
| `nursing` | 간호·보건 | `none` | `q7_nursing` |
| `game_it` | 게임·IT 개발 | `none` | `q7_game_it` |
| `none` | 지금 고른 활동만 볼래요 | `none` | `q7_none` |

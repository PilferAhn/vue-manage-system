// 변경 이력 (사이드바 맨 아래 "변경 이력" → /changelog 화면에 표시)
// 새 변경은 맨 위에 추가. header.vue 의 LAST_UPDATED 날짜도 같이 바꿀 것

export type ChangeLogItem = { area: string; text: string };
export type ChangeLogEntry = { date: string; author: string; items: ChangeLogItem[] };

export const CHANGELOG: ChangeLogEntry[] = [
  {
    date: "2026-12-09",
    author: "오해관",
    items: [
      { area: "Sample Monitor", text: "(12/16) Sample Monitor·개발자 메인 화면의 출하 현위치(투입시간) 칸: 공정명·시간이 두 줄로 꺾여 옆 칸과 줄이 어긋나던 것을 한 줄로 맞춤 (칸 폭 230→260, 넘치면 … 표시·마우스를 대면 전체 표시) (사용자 요청)" },
      { area: "Sample Monitor", text: "(12/16) WHC 현위치 칸(플립본딩·Package·Assy·최종출하, WLP 현재 공정)도 lot 하나를 한 줄로 맞춤: '타 SITE에서 출하된 제품을 받아 두는 공정' 처럼 긴 공정명이 두 줄로 꺾여 Wafer LOT ID 와 줄이 어긋나던 것 수정 (WLP 현재 공정 칸 폭 450→560) (사용자 요청)" },
      { area: "메뉴", text: "(12/15) 왼쪽 메뉴 자동 펼침을 자연스럽게: 펼쳐지기 전에 작은 팝업이 떴다 사라지던 것을 없애고, 옆으로 부드럽게 펼쳐지도록 함 (사용자 요청)" },
      { area: "Tools", text: "(12/15) 25dy 생성기: 작업 목록을 계정별로 기록 — 창을 닫거나 다른 PC 에서도 결과 받기" },
      { area: "Tools", text: "(12/15) Tools > 25dy 생성기 추가 (v1.3 웹 버전): rsm3 불러오기 → 공진기 입력(DOE 포함) → 구조 미리보기 → .25dy 생성 → WIFEM 서버 전송·결과 받기 (사용자 요청)" },
      { area: "CSP 리스트", text: "목록을 최신순으로 표시: 요구일(마지막 저장일)이 늦은 의뢰서가 위, 같은 날이면 나중에 등록한 의뢰서가 위 (사용자 요청)" },
      { area: "CSP 리스트", text: "WebView 화면을 작성 화면과 같은 항목으로 맞춤: Wafer Angle·SiN·AU WIRE·DMC·재질·Bump Map·E/L 항목(IR/JIG/S-para/EVB/수량/Carrier Tape/포장 방향)·LCR·Marking VC·상태 표시 추가, JIG 연결방식 그림 표시, DataSheet 내려받기 (사용자 요청)" },
      { area: "CSP 리스트", text: "엑셀 수정: 포장 방향 칸에 '표준 방향/QPX 방향' 표시(예전엔 빈칸), Bump Map 'Bump Map File' 로 표시, JIG 연결방식 칸에서 업로드 안내문 제거, 'AU GOLD' → 'AU WIRE', 첨부파일(DataSheet·PKG 행×열) 이름 추가 (사용자 요청)" },
      { area: "CSP 조립의뢰서", text: "작성 화면 수정: EVB Setup Port 에 쓴 글이 M/K 마킹 칸에 저장되던 문제, 저장한 DataSheet·PKG 파일·JIG 그림이 다시 열면 안 보이던 문제, 신뢰성을 모두 풀면 이전 값이 남고 Wafer 마킹이 지워지던 문제 수정" },
      { area: "CSP 조립의뢰서", text: "[불러오기] 버튼 추가(임시저장 옆): 이전 차수(같은 차수의 다른 변형 포함) 의뢰서를 골라 내용을 미리 보고 불러옴. 그림·첨부파일도 불러옴. 보라색(SAP·MES) 항목, Product Size, B/G Thickness, 신뢰성, CER 0-2 확인은 불러오지 않음 (사용자 요청)" },
      { area: "CSP 조립의뢰서", text: "Product Size 를 SAP·MES 에서 못 가져오면 시트당 수량(pcs/Sheet)으로 추정해 팝업으로 확인 후 채움. 추정 크기가 Chip size 보다 클 때만 (사용자 요청)" },
      { area: "CSP 조립의뢰서", text: "SiN Open Size(개구부) 필수: 비어 있으면 빨간색으로 표시하고 임시저장·작성완료 불가 (사용자 요청)" },
      { area: "FAB Probe", text: "Complete 처리 시 개발자에게 측정 완료 메일 자동 발송 (참조: 김수정, hkoh) (사용자 요청)" },
      { area: "FAB Probe", text: "(12/10) IDT프로브 완료 메일의 제목·본문에 Note 내용 표시: 'IDT프로브(Note)' (사용자 요청)" },
      { area: "투입계획서", text: "(12/10) 전차수 비교: My Form List·작성 화면의 [전차수 비교] 버튼으로 Wafer(HS 포함)/PST/메탈(IDT·SiO2·Seed)/Passivation 동일 여부를 그림으로 표시, 이미지로 저장. 작성 시 불러온 원본 P/N 을 저장해 비교 기본 대상으로 사용 (사용자 요청)" },
      { area: "투입계획서", text: "(12/10) 전차수 비교: [복사하기] 버튼(메일·엑셀 등에 붙여넣기), 동일하지 않은 항목을 맨 위에 표시, WJC 일본어 (사용자 요청)" },
      { area: "공통", text: "(12/11) 2시간 동안 사용하지 않으면 자동 로그아웃 (1분 전 안내, [계속 사용]으로 연장). Fab Card 작성 현황 화면은 제외 (사용자 요청)" },
      { area: "FAB", text: "(12/11) Fab Card 작성 현황: 마우스를 올려도 줄 색(파랑/주황/빨강) 유지 (사용자 요청)" },
      { area: "투입계획서", text: "(12/11) 전차수 비교 [복사하기]: PowerPoint 에 붙여넣으면 제목·표가 겹치던 문제 → 전체를 표 하나로 복사" },
      { area: "PDT 의뢰서", text: "(12/14) 투입계획서 [의뢰서 선택 → PDT 의뢰]로 들어가면 수량을 골라도 SPL 표가 안 나오고 Band·Bandwidth 가 동작하지 않던 문제 → 투입계획서 내용(기종·차수·작성자·의뢰자·목적·제품정보)을 채운 채 일반 PDT 의뢰서 작성 화면으로 열리게 함 (사용자 요청)" },
      { area: "PDT 의뢰서", text: "(12/14) 작성 화면을 다시 열면 수량을 골라도 SPL 표가 안 나오던 문제(임시저장된 Band 가 목록에 없을 때 오류) 수정, 다시 열었을 때 Band·Bandwidth 목록이 비어 있던 문제 수정" },
      { area: "PDT 의뢰서", text: "(12/14) SPL 정보 표: SnP 파일명이 한 줄에 몇 글자씩 세로로 길게 쌓이던 문제 → 다른 칸 폭을 줄이고 파일명 칸을 넓힘(작은 글씨)" },
      { area: "PDT 의뢰서", text: "(12/14) NR Band 에 'n116(Hblock)' 추가: FDD, Uplink 1915~1920 / Downlink 1995~2000 MHz. 작성 화면과 의뢰서 상세·측정 화면(System 대역 표시) 모두 (사용자 요청)" },
      { area: "메일", text: "TEG 완료 메일, FAB Probe 완료 메일의 글씨를 크고 보기 좋게 변경 (사용자 요청)" },
      { area: "메일", text: "(12/14) 측정 메일 제목 앞에 종류 표시: TEG 완료 '[TEG]', FAB Probe 완료 '[FAB_PROBE]', WHC 메일 3종(데이터 확인 요청·측정 완료 알림) '[WHC]'. PDT 결과보고서 메일 '[PDT]' 는 59번 서버에 요청 (사용자 요청)" },
      { area: "투입계획서", text: "(12/15) [제출] 시 Wafer 를 고르지 않았거나, HS 웨이퍼인데 HS Wafer Structure 를 고르지 않았으면 안내창을 띄우고 제출하지 않음 (사용자 요청)" },
      { area: "메일", text: "(12/14) 보내는 사람을 측정 시스템 전용 계정 'RF개발팀 측정'(rf_measure@wisol.co.kr)으로 변경: Fab Card 작성 요청, TEG·FAB Probe 완료, WHC 메일 3종. PDT 결과보고서 메일(59번 서버)도 13:34 부터 같은 계정으로 발송 (사용자 요청)" },
      { area: "일본어(WJC)", text: "CSP 조립의뢰서의 필수 항목 경고, Product Size 추정 팝업, 불러오기 창을 WJC 소속 사용자에게 일본어로 표시 (원어민 검수 전)" },
      { area: "CSP 조립의뢰서", text: "의뢰날짜: 열 때마다 오늘로 바뀌던 것을 처음 의뢰한 날짜가 유지되도록 변경 (새 의뢰서만 오늘 날짜) (사용자 요청)" },
    ],
  },
  {
    date: "2026-12-06",
    author: "오해관",
    items: [
      { area: "Fab Card", text: "작성 요청 메일 발송 기준 변경: 주말·휴일 상관없이 Fab Card 전달일 전날 16:00 까지 MES 기준 미작성이면 발송 (매일 16:00 확인)" },
      { area: "Fab Card", text: "작성 요청 메일 본문을 굵은 글씨로 강조 (핵심 문장 빨간 큰 글씨, 전달일·투입예정일 강조 상자)" },
    ],
  },
  {
    date: "2026-12-05",
    author: "오해관",
    items: [
      { area: "Tools", text: "Tools > DRC(개발중) 추가 (WDRC v2.16 웹 버전, 개발 중): DXF 도면을 올려 설계 규칙 검사, 결과표·도면 보기·결과 DXF 내려받기. 올린 도면과 결과는 7일 보관" },
      { area: "Sample Monitor", text: "Wafer LOT ID 열을 항상 표시, [LOT ID 보기] 버튼 제거 (사용자 요청)" },
      { area: "Sample Monitor", text: "[DV only], [출하완료 보기] 버튼 제거 (사용하지 않는 기능)" },
      { area: "메일", text: "WHC 측정 메일(Feedback 요청/측정 완료/재측정 요청)을 사용자 정보에 등록된 메일 주소로 발송 (사번과 메일이 다른 사용자에게 반송되던 문제 수정)" },
    ],
  },
  {
    date: "2026-12-04",
    author: "오해관",
    items: [
      { area: "메인 화면", text: "개발자용 메인 화면에 To do 추가: 내가 담당/의뢰한 건 중 MES 기준 Fab Card 미작성 건을 전달일 순으로 표시 (전달일 임박 시 빨간 글씨)" },
      { area: "Fab Card", text: "Fab Card 전달일 전 근무일 15:00 에 MES 기준 미작성 건의 담당자/의뢰자에게 작성 요청 메일 발송 (MES 에 없는 건은 제외, 같은 날 같은 P/N 은 1회). '이미 입력하셨으면 무시하셔도 됩니다' 문구 포함" },
    ],
  },
  {
    date: "2026-11-23",
    author: "오해관",
    items: [
      { area: "메인 화면", text: "바로가기에 [작성된 의뢰 항목 (TEG/PDT)] 버튼 복구 → 내 의뢰서 목록(TEG/PDT) 화면 (사용자 요청)" },
      { area: "의뢰서 작성", text: "의뢰서 작성/보기 화면에서는 마우스를 왼쪽으로 옮겨도 메뉴가 자동으로 펼쳐지지 않음 (사용자 요청)" },
      { area: "공통", text: "상단 홈 버튼 옆에 메뉴 열기/닫기 아이콘 추가" },
      { area: "공통", text: "왼쪽 메뉴 자동 펼침 대기 시간 0.15초 → 0.5초 (너무 빨리 펼쳐진다는 요청), 접힘 대기 0.4초" },
      { area: "공통", text: "메뉴 고정 추가: 메뉴 맨 아래 [📌 메뉴 고정] → 화면을 골라도 접히지 않고 재접속해도 펼친 상태 유지 (사람마다 브라우저에 저장)" },
      { area: "공통", text: "메뉴 이름 짧게: Power Durability Test → PDT, Teg Measurement → TEG, WHC Measurement → WHC, Statistics → 통계, Create Request Form → 의뢰서, Development SAMPLE → 개발 샘플, CSP Req Form List → CSP 리스트, Measurement monitor → 측정 현황" },
      { area: "공통", text: "메뉴 폭 250 → 190px: 긴 메뉴 이름 줄임(Package(PCB) COST → PKG cost, K1 IND/CAP 기준값, 완제품 (Reel), Solder/LOT 등록, Fab Card 현황, SPL 현황 (HQ), TCF 계산기, PDT/TEG/WHC 통계 등), 그래도 길면 두 줄로 표시" },
      { area: "의뢰서 작성", text: "이전 차수 불러오기에 Package, Designer, Band, Filter Type 추가" },
      { area: "의뢰서 작성", text: "IDT 입력 수정: 웨이퍼 종류/공정을 바꾼 뒤 두께 입력칸이 안 생기던 문제, 웨이퍼 변경 시 설비 목록이 비던 문제, IDT 종류를 바꾸면 고른 설비가 IDT#5 로 되돌아가던 문제, Special 선택 시 선택칸이 사라지던 문제" },
      { area: "의뢰서 작성", text: "레이어 두께는 칸마다 숫자 하나만 허용 (예전에는 '15/5/139/10' 이 검사를 통과해 저장 단계에서 실패), Dual-IDT M1B 두께도 검사" },
      { area: "코드 정리", text: "코드 리뷰 반영: MES 자동 보정이 값 변화 없이 '수정자 MES' 로 기록되던 가능성 제거, MES 연동 중 서버 응답이 멈추던 구조 수정, 서버 작업자 4개로 복귀(주기 작업 중복 실행 방지)" },
      { area: "코드 정리", text: "휴일 목록을 한 곳(korean-holidays.ts)에서 관리, 로그아웃 처리 통일, Fab Card 화면 안 쓰는 코드 정리, 백업 파일 삭제" },
      { area: "Form Review", text: "엑셀 버튼을 위로 이동(통계·투입일 필터와 한 줄), 표가 화면 아래까지 채움, 불필요한 여백 제거" },
      { area: "Form Review", text: "엑셀: 만드는 동안(약 30초) 안내 유지·버튼 잠금(중복 요청 방지), 주차 선택 53주까지, Fab Card 전달일 날짜 형식 통일" },
      { area: "Form Review", text: "주차 탭을 오갈 때 느리던 문제 수정: 한 번 연 탭은 유지(다시 조회/그리기 안 함), [새로고침] 버튼 추가, Delay/Drop 후 Fab Card 작성 여부도 다시 확인" },
    ],
  },
  {
    date: "2026-11-22",
    author: "오해관",
    items: [
      { area: "로그인", text: "브라우저를 닫았다 다시 열면 로그아웃되고 로그인 화면부터 시작 (이전 화면이 로그인된 채 열리던 문제 수정)" },

      { area: "메인 화면", text: "개발자용 메인 화면으로 변경: 사용자 정보·접속 시간, 바로가기(샘플 의뢰서 작성), 진행 요약(투입 대기/FAB/HQ·출하/WHC/WHC 입고/작성한 의뢰서)" },
      { area: "메인 화면", text: "My Form List: 본인 의뢰서, [의뢰서 입력] 버튼 강조, 수정자 MES 변경 내용 표시" },
      { area: "메인 화면", text: "내 샘플 모니터: Sample Monitor 표 그대로(FAB → HQ → WHC 진행), 본인 샘플만, 좌우 스크롤" },
      { area: "메인 화면", text: "달력: 내 샘플 일정(투입 계획/FAB 투입/OUT 계획/FAB OUT/WHC 도착), 한국 공휴일·창립기념일(9/1) 표시" },
      { area: "메인 화면", text: "admin 계정은 기존 메인 화면 유지" },

      { area: "일본어(WJC)", text: "WJC 소속 사용자: 메인 화면, 의뢰서 작성 P/N 안내, 이전 차수 불러오기 팝업, 투입취소 안내 팝업을 일본어로 표시 (원어민 검수 전)" },

      { area: "Sample Monitor", text: "조회 기간 선택 추가 (60/120/180일, 기본 60일) → 조회 속도 개선" },
      { area: "Sample Monitor", text: "개발자 이름 강조, FAB 현위치 한 줄 표시(넘치면 … / 마우스를 대면 전체), 스크롤바 길이 오류 수정" },

      { area: "Fab Card 작성 현황", text: "모니터 표시용으로 화면에 꽉 차게, No 열 제거, 5분 자동 새로고침" },
      { area: "Fab Card 작성 현황", text: "빨간 행 깜박임 (매일 07:00~22:00), 시간이 지나면 색 자동 갱신, 새로고침 때 중복 행 생기던 문제 수정" },
      { area: "Fab Card 작성 현황", text: "Not Found 밑 '투입취소 확인 요망' 표시, 투입예정일 3일 전까지는 'MES 등록 대기'로 표시" },
      { area: "Fab Card 작성 현황", text: "투입취소 확인 대상 건은 해당 개발자 로그인 시 팝업 안내 (My Form List 에서 Delete 안내)" },
      { area: "Fab Card 작성 현황", text: "연초(1월 1~2주)에 작년 말 주차 건이 빠지던 문제 수정" },

      { area: "MES 연동", text: "MES 투입계획(10.20.10.128) 기준 매수/투입예정일 자동 보정 (평일 08~19시 30분마다), 수정자 'MES' 로 기록" },
      { area: "MES 연동", text: "수정자 MES 의 변경 내용(항목/변경 전→후) 이력 저장, My Form List 에서 MES 에 마우스를 대면 확인" },

      { area: "의뢰서", text: "의뢰서 선택 팝업에서 화면 이동 후 홈 버튼이 눌리지 않던 문제 수정" },
      { area: "Admin Option", text: "의뢰서 입력 가능 기간 자동 설정: 매주 토 00:00 ~ 월 23:59 (매주 금 16:10 자동 갱신)" },
      { area: "공통", text: "회사 공휴일 2027년 추가, 2026-07-17 휴일 인식 오류 수정 (Fab Card 전달일·리드타임 계산)" },
      { area: "공통", text: "상단에 업데이트 날짜/개발자/개선 요청 안내 표시, DV2 메뉴 사용 중지" },
      { area: "서버", text: "백엔드 작업자 4 → 8개 (동시 접속 대비)" },
    ],
  },
];

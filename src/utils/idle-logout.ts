// 2시간 동안 사용하지 않으면 자동 로그아웃 (2026-12-11 사용자 요청)
// - "사용" = 마우스 움직임/클릭, 키보드, 스크롤, 터치. 같은 브라우저의 다른 탭에서 쓴 것도 사용으로 본다 (localStorage 공유)
// - 로그아웃 1분 전에 안내 창 → [계속 사용] 을 누르면 연장
// - 모니터에 계속 띄워 두는 화면(IDLE_EXEMPT_ROUTES)은 로그아웃하지 않음
// - PC 가 절전에서 깨어났을 때도 바로 판단 (화면 이동 시 router 에서도 확인)

import type { Router } from "vue-router";
import { ElMessageBox } from "element-plus";
import { clearLoginState } from "./login-session";
import { isJapaneseUser } from "./i18n";

export const IDLE_LIMIT_MS = 2 * 60 * 60 * 1000; // 2시간
const WARN_BEFORE_MS = 60 * 1000; // 1분 전 안내
const CHECK_MS = 15 * 1000; // 15초마다 확인 (부담 없음)
const WRITE_GAP_MS = 15 * 1000; // 사용 시각 기록은 15초에 한 번만
export const LAST_ACTIVITY_KEY = "rf_last_activity";

// 로그아웃하지 않는 화면 (라우터 name). 모니터에 계속 띄워 두는 화면만 넣는다
export const IDLE_EXEMPT_ROUTES = new Set<string>([
  "PlanedWholeApps", // Fab Card 작성 현황
]);

const L = (ko: string, ja: string) => (isJapaneseUser() ? ja : ko);

let lastWrite = 0;
let warningOpen = false;
let started = false;

/** 지금 사용 중이라고 기록 */
export function touchActivity(force = false) {
  const now = Date.now();
  if (!force && now - lastWrite < WRITE_GAP_MS) return;
  lastWrite = now;
  localStorage.setItem(LAST_ACTIVITY_KEY, String(now));
}

function lastActivity(): number {
  const v = Number(localStorage.getItem(LAST_ACTIVITY_KEY));
  return Number.isFinite(v) && v > 0 ? v : Date.now();
}

const isLoggedIn = () => !!localStorage.getItem("ms_username");

/** 로그인 상태인데 마지막 사용 후 2시간이 지났는가 (router 에서 화면 이동 전에 사용) */
export function isIdleExpired(routeName?: unknown): boolean {
  if (!isLoggedIn()) return false;
  if (typeof routeName === "string" && IDLE_EXEMPT_ROUTES.has(routeName)) return false;
  const raw = localStorage.getItem(LAST_ACTIVITY_KEY);
  if (!raw) return false; // 이 기능 이전에 로그인한 사람: 처음 한 번은 지금부터 계산
  return Date.now() - Number(raw) >= IDLE_LIMIT_MS;
}

function logout(router: Router) {
  // 로그아웃 버튼(header.vue)과 같은 처리. router 가 이 파일을 불러오므로 FAB 쪽 파일은 필요할 때만 불러옴(순환 방지)
  import("./Fab/fab-card-monitor").then((m) => m.resetCancelCheckPopup()).catch(() => {});
  clearLoginState();
  ElMessageBox.closeAll();
  warningOpen = false;
  router.push("/login");
  ElMessageBox.alert(
    L("2시간 동안 사용하지 않아 자동으로 로그아웃되었습니다.\n다시 로그인해 주세요.",
      "2時間操作がなかったため、自動的にログアウトしました。\n再度ログインしてください。"),
    L("자동 로그아웃", "自動ログアウト"),
    { confirmButtonText: "OK", customStyle: { whiteSpace: "pre-line" } }
  ).catch(() => {});
}

function showWarning() {
  warningOpen = true;
  ElMessageBox.confirm(
    L("1분 동안 사용이 없으면 자동으로 로그아웃됩니다.\n작성 중인 내용이 있으면 먼저 저장해 주세요.",
      "1分以内に操作がない場合、自動的にログアウトします。\n作成中の内容があれば先に保存してください。"),
    L("자동 로그아웃 안내", "自動ログアウトのお知らせ"),
    {
      confirmButtonText: L("계속 사용", "引き続き使用"),
      showCancelButton: false,
      type: "warning",
      customStyle: { whiteSpace: "pre-line" },
    }
  )
    .then(() => touchActivity(true))
    .catch(() => touchActivity(true))
    .finally(() => (warningOpen = false));
}

function check(router: Router) {
  if (!isLoggedIn()) return;
  const name = router.currentRoute.value.name;
  if (typeof name === "string" && IDLE_EXEMPT_ROUTES.has(name)) {
    touchActivity(); // 모니터 화면은 계속 사용 중으로 봄
    return;
  }
  const idle = Date.now() - lastActivity();
  if (idle >= IDLE_LIMIT_MS) {
    logout(router);
  } else if (idle >= IDLE_LIMIT_MS - WARN_BEFORE_MS) {
    if (!warningOpen) showWarning();
  } else if (warningOpen) {
    // 다른 탭에서 사용함 → 안내 창 닫기
    ElMessageBox.close();
    warningOpen = false;
  }
}

/** 로그인 후 화면(home.vue)에서 한 번 시작 */
export function startIdleLogout(router: Router) {
  if (started) return;
  started = true;
  if (!localStorage.getItem(LAST_ACTIVITY_KEY)) touchActivity(true);
  const onUse = () => {
    if (!warningOpen) touchActivity(); // 안내 창이 떠 있을 때는 [계속 사용] 버튼으로만 연장
  };
  for (const ev of ["mousemove", "mousedown", "keydown", "wheel", "touchstart", "scroll"]) {
    window.addEventListener(ev, onUse, { passive: true, capture: true });
  }
  window.setInterval(() => check(router), CHECK_MS);
  // 절전 해제 / 탭으로 돌아왔을 때 바로 확인
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") check(router);
  });
}

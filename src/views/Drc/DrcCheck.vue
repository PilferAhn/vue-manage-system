<template>
  <div class="drc-page">
    <div class="drc-head">
      <span class="drc-title">WDRC (Design Rule Check)</span>
      <el-tag v-if="info.version" type="info" effect="plain">{{ info.version }}</el-tag>
      <el-button link type="primary" @click="noteVisible = true">변경 이력</el-button>
      <span v-if="serverError" class="drc-server-error">DRC 서버에 연결할 수 없습니다. ({{ serverError }})</span>
    </div>

    <div class="drc-body">
      <!-- 왼쪽 : 입력 -->
      <div class="drc-card drc-left">
        <el-upload
          drag
          action="#"
          accept=".dxf"
          :auto-upload="false"
          :show-file-list="false"
          :on-change="onFileChange"
          :disabled="busy"
        >
          <div class="drc-drop">
            <div v-if="!file">DXF 파일을 여기에 끌어 놓거나 눌러서 선택하세요</div>
            <div v-else>
              <b>{{ file.name }}</b>
              <div class="drc-sub">{{ (file.size / 1048576).toFixed(1) }} MB · 다른 파일로 바꾸려면 다시 끌어 놓으세요</div>
            </div>
          </div>
        </el-upload>

        <el-form label-position="top" class="drc-form">
          <el-form-item label="Type (기종)">
            <el-select v-model="form.type" filterable placeholder="SELECT TYPE" style="width: 100%" :disabled="busy">
              <el-option v-for="t in info.types" :key="t.name" :label="t.name" :value="t.name" />
            </el-select>
          </el-form-item>

          <el-form-item v-if="isBdmp" label="BDMP 패키지 종류">
            <el-radio-group v-model="form.variant" :disabled="busy">
              <el-radio-button label="Normal" value="Normal" />
              <el-radio-button label="SB" value="SB" />
            </el-radio-group>
            <div v-if="!form.variant" class="drc-hint drc-need">SB / Normal 중 하나를 선택하세요.</div>
          </el-form-item>

          <el-form-item v-if="isTs" label="SiO2 트리머 두께 [um]">
            <el-input-number v-model="form.sio2" :min="0" :max="2400" :step="100" :disabled="busy" />
            <div class="drc-hint">
              G-090 COT 여유 : ~600 → 5um, 601~1200 → 6um, 1201~1800 → 7um, 1801~2400 → 8um<br />
              G-125 PAD-COT Overlap : ~600 → 2.5um, 601~1200 → 3.5um, 1201~1800 → 4.5um, 1801~2400 → 5.5um
            </div>
          </el-form-item>

          <el-form-item v-if="isTs">
            <el-checkbox v-model="form.automotive" :disabled="busy">전장용 (Automotive)</el-checkbox>
            <div v-if="form.automotive" class="drc-warn">⚠ 전장용 TS 기종입니다. 접지선 제거 되어야 합니다.</div>
          </el-form-item>

          <div class="drc-row">
            <el-form-item label="Code" class="drc-grow">
              <el-input v-model="form.code" :disabled="busy" />
            </el-form-item>
            <el-form-item label="MP Ver" class="drc-grow">
              <el-input v-model="form.mpver" :disabled="busy" />
            </el-form-item>
          </div>
          <el-form-item label="Developer">
            <el-input v-model="form.developer" :disabled="busy" />
          </el-form-item>
        </el-form>

        <div class="drc-buttons">
          <el-button type="primary" size="large" :disabled="!canRun" :loading="uploading" @click="execute">
            {{ uploading ? "올리는 중" : "실행 (Execute)" }}
          </el-button>
          <el-button v-if="busy && job" size="large" @click="cancel">중지</el-button>
        </div>

        <div v-if="job" class="drc-progress">
          <div class="drc-state">
            <span>{{ stateText }}</span>
            <span v-if="st.progress && st.progress.total">{{ st.progress.done }} / {{ st.progress.total }}</span>
          </div>
          <el-progress :percentage="percent" :status="progressStatus" :show-text="false" :stroke-width="10" />
          <el-alert
            v-if="st.state === 'queued' && st.queue_pos"
            type="warning"
            :closable="false"
            show-icon
            style="margin-top: 8px"
            :title="'지금 ' + (st.max_parallel || 4) + '명이 검사 중입니다. 잠시 기다려 주세요.'"
            :description="(st.queue_pos ? '대기 순서 ' + st.queue_pos + '번째입니다. ' : '') + '앞선 검사가 끝나면 자동으로 시작합니다. 이 화면을 닫지 말고 기다려 주세요.'"
          />
          <div v-if="st.error" class="drc-error-text">{{ st.error }}</div>
        </div>
        <div class="drc-hint drc-keep">
          올린 도면은 검사가 끝나면 서버에서 바로 지워집니다. 결과(결과 DXF·도면 보기)는 {{ info.keep_hours || 1 }}시간 동안만 보관됩니다.
        </div>
      </div>

      <!-- 오른쪽 : 결과 -->
      <div class="drc-card drc-right">
        <div class="drc-result-head">
          <span class="drc-section">Results</span>
          <span v-if="runName" class="drc-sub">{{ runName }}<template v-if="runAt"> · 실행 {{ runAt }}</template></span>
          <span class="drc-grow"></span>
          <el-tag v-if="count.error" type="danger" effect="dark">Error {{ count.error }}</el-tag>
          <el-tag v-if="count.check" effect="dark">CHECK {{ count.check }}</el-tag>
          <el-tag v-if="count.warning" type="warning" effect="dark">Warning {{ count.warning }}</el-tag>
          <el-tag v-if="count.skip" type="info" effect="dark">NOT CHECKED {{ count.skip }}</el-tag>
          <el-tag v-if="count.pass" type="success" effect="dark">Pass {{ count.pass }}</el-tag>
        </div>
        <div class="drc-result-buttons">
          <el-button :disabled="!st.has_view" @click="openViewer(null)">전체 도면 보기</el-button>
          <el-button :disabled="!st.output" @click="download">결과 DXF 내려받기</el-button>
          <el-tooltip content="결과 표(Pass 포함)를 색과 함께 복사합니다. Word·Excel·메일에 붙여 넣으세요." placement="top">
            <el-button :disabled="!sortedResults.length" @click="copyResults">결과 복사</el-button>
          </el-tooltip>
          <el-checkbox v-model="hidePass" class="drc-hidepass">Pass 숨기기</el-checkbox>
          <span class="drc-grow"></span>
          <span class="drc-sub">규칙 줄을 누르면 Error Output 에서 그 부분을 보여 줍니다</span>
          <el-button v-if="!logVisible" link type="primary" @click="logVisible = true">Error Output 펴기</el-button>
        </div>

        <!-- 결과표와 Error Output 을 나란히 (좁은 화면에서는 Error Output 이 위) -->
        <div class="drc-split" :class="{ 'drc-split-nolog': !logVisible }">
        <div class="drc-pane drc-pane-table">
        <el-table
          :data="shownResults"
          row-key="rule"
          size="small"
          border
          class="drc-table"
          height="100%"
          highlight-current-row
          :row-class-name="rowClass"
          empty-text="실행하면 결과가 여기에 나옵니다"
          @row-click="onRowClick"
        >
          <el-table-column type="expand" width="28">
            <template #default="{ row }">
              <div class="drc-explain">
                <div v-if="!row.explain.length" class="drc-sub">추가 설명이 없습니다.</div>
                <div v-for="(line, i) in row.explain" :key="i" :class="i === 0 ? 'drc-explain-title' : 'drc-explain-line'">
                  {{ i === 0 ? line : "- " + line }}
                </div>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="rule" label="Rule" width="76" align="center" />
          <el-table-column label="Result" width="150" align="center">
            <template #default="{ row }">
              <span class="drc-badge" :class="'drc-' + row.kind">{{ row.result }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="desc" label="Description" min-width="200" show-overflow-tooltip />
          <el-table-column label="" width="120" align="center">
            <template #default="{ row }">
              <el-button link type="primary" :disabled="!st.has_view" @click.stop="openViewer(row)">도면</el-button>
              <el-button link type="primary" :disabled="!row.help" @click.stop="openHelp(row)">도움말</el-button>
            </template>
          </el-table-column>
        </el-table>
        </div>

        <div v-show="logVisible" class="drc-pane drc-pane-log">
          <div class="drc-result-head">
            <span class="drc-section">Error Output</span>
            <span v-if="logRule" class="drc-sub">{{ logRule }} 부분 표시</span>
            <span class="drc-grow"></span>
            <el-button link @click="logVisible = false">접기</el-button>
          </div>
          <div ref="logBox" class="drc-log">
            <div
              v-for="(l, i) in st.logs"
              :key="i"
              :class="{ 'drc-log-hit': logHits.includes(i) }"
              :style="{ color: logColor(l.color), fontWeight: l.bold ? 'bold' : 'normal', paddingLeft: l.indent ? '18px' : '0' }"
            >{{ l.indent ? "- " + l.text : l.text }}</div>
          </div>
        </div>
        </div>
      </div>
    </div>

    <!-- 실행 중 질문 (D-010 소형화 사유 등) -->
    <el-dialog
      v-model="questionVisible"
      :title="question ? question.title : ''"
      width="520px"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      :show-close="false"
    >
      <div v-if="question">
        <div class="drc-question">{{ question.label }}</div>
        <el-radio-group v-model="questionAnswer" class="drc-question-items">
          <el-radio v-for="it in question.items" :key="it" :label="it" :value="it">{{ it }}</el-radio>
        </el-radio-group>
      </div>
      <template #footer>
        <el-button @click="sendAnswer(false)">취소</el-button>
        <el-button type="primary" :disabled="!questionAnswer" @click="sendAnswer(true)">확인</el-button>
      </template>
    </el-dialog>

    <!-- 변경 이력 -->
    <el-dialog v-model="noteVisible" title="WDRC 변경 이력" width="820px">
      <pre class="drc-note">{{ info.release_note }}</pre>
    </el-dialog>

    <!-- 도면 뷰어 -->
    <el-dialog v-model="viewerVisible" fullscreen class="drc-viewer-dialog" @opened="onViewerOpened" @closed="onViewerClosed">
      <template #header>
        <div class="drc-viewer-head">
          <b>{{ viewerRule ? viewerRule.rule + " " + viewerRule.desc : "전체 도면" }}</b>
          <template v-if="errorBoxes.length">
            <el-button size="small" @click="gotoError(-1)">◀</el-button>
            <span>에러 위치 {{ errorIndex + 1 }} / {{ errorBoxes.length }}</span>
            <el-button size="small" @click="gotoError(1)">▶</el-button>
          </template>
          <el-button size="small" @click="fitAll">전체 보기</el-button>
          <el-button size="small" :type="measureOn ? 'primary' : ''" @click="toggleMeasure">거리 재기</el-button>
          <span class="drc-coord">{{ coordText }}</span>
          <span v-if="measureText" class="drc-measure">{{ measureText }}</span>
        </div>
      </template>
      <div class="drc-viewer">
        <div ref="canvasBox" class="drc-canvas-box">
          <canvas
            ref="canvas"
            @wheel.prevent="onWheel"
            @mousedown="onMouseDown"
            @mousemove="onMouseMove"
            @mouseup="onMouseUp"
            @mouseleave="onMouseUp"
            @dblclick="fitAll"
          ></canvas>
          <div v-if="viewLoading" class="drc-view-loading">도면을 불러오는 중...</div>
          <div class="drc-view-help">
            휠 : 확대/축소 · 끌기 : 이동 · 더블클릭 : 전체 보기 · 거리 재기 : 두 점을 차례로 클릭 (꼭짓점에 자동으로 붙음)
          </div>
        </div>
        <div class="drc-layers">
          <div class="drc-layers-head">
            <b>Layers</b>
            <span>
              <el-button link size="small" @click="setAllLayers(true)">모두 켜기</el-button>
              <el-button link size="small" @click="setAllLayers(false)">모두 끄기</el-button>
            </span>
          </div>
          <div class="drc-layers-list">
            <label v-for="(L, i) in viewLayers" :key="i" class="drc-layer">
              <input type="checkbox" v-model="L.on" @change="draw" />
              <span class="drc-swatch" :style="{ background: L.color }"></span>
              <span :class="{ 'drc-layer-error': L.error }">{{ L.name }}</span>
            </label>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
/**
 * WDRC 웹 화면
 * - DRC 서버(drc_server/server.py)의 /drc_api 를 부른다. (vite.config.ts proxy 에 "/drc_api" 필요)
 * - PC 프로그램(pysidemain.py)과 같은 흐름 : 파일 선택 -> Type -> 실행 -> 결과표 -> 도면 보기
 */
import { ref, reactive, computed, onMounted, onBeforeUnmount, nextTick, watch } from "vue";
import axios from "axios";
import { ElMessage } from "element-plus";

const API = "/drc_api";
const JOB_KEY = "drc_last_job";

const info = reactive<any>({ version: "", types: [], release_note: "", keep_days: 7, max_upload_mb: 300 });
const serverError = ref("");
const file = ref<File | null>(null);
const form = reactive<any>({ type: "", variant: "", sio2: 1200, automotive: false, code: "", mpver: "", developer: "" });

const job = ref("");
const runName = ref("");
const runAt = ref("");   // 실행 날짜 (결과 복사에 넣는다)
const uploading = ref(false);
const st = reactive<any>({ state: "", progress: { done: 0, total: 0, current: "" }, logs: [], results: [], question: null, output: null, has_view: false, error: null, elapsed: null });
let timer: any = null;

const hidePass = ref(false);
const logVisible = ref(true);
const noteVisible = ref(false);
const logBox = ref<HTMLElement | null>(null);
const logRule = ref("");          // Error Output 에서 보여 주는 규칙
const logHits = ref<number[]>([]); // 그 규칙의 줄 번호 (강조)

const typeInfo = computed(() => info.types.find((t: any) => t.name === form.type));
const isBdmp = computed(() => !!typeInfo.value && typeInfo.value.bdmp);
const isTs = computed(() => !!typeInfo.value && typeInfo.value.ts);
const busy = computed(() => uploading.value || ["queued", "running", "waiting"].includes(st.state));
const canRun = computed(() => {
  if (busy.value || !file.value || !form.type) return false;
  if (isBdmp.value && !form.variant) return false;
  if (isTs.value && (form.sio2 === null || form.sio2 === undefined)) return false;
  return true;
});

const stateText = computed(() => {
  switch (st.state) {
    case "queued": return "대기 중" + (st.queue_pos ? " (" + st.queue_pos + "번째)" : "");
    case "running": return "검사 중" + (st.progress && st.progress.current ? " : " + st.progress.current : "");
    case "waiting": return "확인이 필요합니다";
    case "done": return "완료" + (st.elapsed ? " (" + st.elapsed + "초)" : "");
    case "failed": return "실패";
    case "cancelled": return "중지됨";
    default: return "";
  }
});
const percent = computed(() => {
  if (st.state === "done") return 100;
  if (!st.progress || !st.progress.total) return 0;
  return Math.round((st.progress.done / st.progress.total) * 100);
});
const progressStatus = computed(() => (st.state === "done" ? "success" : st.state === "failed" ? "exception" : st.state === "cancelled" ? "warning" : ""));

// 결과표 : 에러가 먼저 나오게
const KIND_ORDER: any = { error: 0, check: 1, warning: 2, skip: 3, pass: 4 };
const sortedResults = computed(() =>
  [...st.results].sort((a: any, b: any) => KIND_ORDER[a.kind] - KIND_ORDER[b.kind] || a.rule.localeCompare(b.rule))
);
const shownResults = computed(() => (hidePass.value ? sortedResults.value.filter((r: any) => r.kind !== "pass") : sortedResults.value));
const count = computed(() => {
  const c: any = { error: 0, check: 0, warning: 0, skip: 0, pass: 0 };
  for (const r of st.results) c[r.kind]++;
  return c;
});
function rowClass({ row }: any) {
  return "drc-row-" + row.kind;
}
function logColor(c: string) {
  const map: any = { blue: "#1d5fd0", green: "#1a8f3c", red: "#d92b2b", orange: "#d97a00", gray: "#888", black: "#222" };
  return map[c] || "#222";
}

function errorText(e: any) {
  const d = e && e.response && e.response.data;
  if (d && typeof d.detail === "string") return d.detail;
  return (e && e.message) || "오류";
}

async function loadInfo() {
  try {
    const res = await axios.get(API + "/info");
    Object.assign(info, res.data);
    serverError.value = "";
  } catch (e: any) {
    serverError.value = errorText(e);
  }
}

async function onFileChange(uploadFile: any) {
  const raw: File = uploadFile.raw;
  if (!raw) return;
  if (!raw.name.toLowerCase().endsWith(".dxf")) {
    ElMessage.error("DXF 파일만 검사할 수 있습니다.");
    return;
  }
  if (raw.size > info.max_upload_mb * 1048576) {
    ElMessage.error("파일이 너무 큽니다. (최대 " + info.max_upload_mb + "MB)");
    return;
  }
  file.value = raw;
  // 파일이 바뀌면 전장용 여부는 매번 다시 확인해야 하므로 초기화 (PC 프로그램과 같음)
  form.automotive = false;
  form.variant = "";
  try {
    const res = await axios.get(API + "/guess", { params: { name: raw.name } });
    form.type = res.data.type || "";
    form.code = res.data.code || "";
    form.mpver = res.data.mpver || "";
  } catch (e) {
    /* 추정 실패는 무시 : 직접 고르면 된다 */
  }
}

watch(() => form.type, () => {
  form.variant = "";
});

function resetState() {
  Object.assign(st, { state: "", progress: { done: 0, total: 0, current: "" }, logs: [], results: [], question: null, output: null, has_view: false, error: null, elapsed: null });
  viewData = null;
  viewJob = "";
  logRule.value = "";
  logHits.value = [];
}
function nowText() {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + " " + p(d.getHours()) + ":" + p(d.getMinutes());
}

async function execute() {
  if (!canRun.value || !file.value) return;
  resetState();
  uploading.value = true;
  try {
    const fd = new FormData();
    fd.append("file", file.value);
    fd.append("type", form.type);
    fd.append("variant", isBdmp.value ? form.variant : "Normal");
    fd.append("sio2", isTs.value ? String(form.sio2) : "");
    fd.append("automotive", isTs.value && form.automotive ? "true" : "false");
    fd.append("code", form.code || "");
    fd.append("mpver", form.mpver || "");
    fd.append("developer", form.developer || "");
    fd.append("user", localStorage.getItem("id") || localStorage.getItem("ms_username") || "");
    const res = await axios.post(API + "/run", fd);
    job.value = res.data.job;
    runName.value = res.data.filename + " · " + form.type;
    runAt.value = nowText();
    sessionStorage.setItem(JOB_KEY, JSON.stringify({ job: job.value, name: runName.value, at: runAt.value }));
    st.state = "queued";
    startPolling();
  } catch (e: any) {
    ElMessage.error("실행하지 못했습니다 : " + errorText(e));
  } finally {
    uploading.value = false;
  }
}

function startPolling() {
  stopPolling();
  timer = setInterval(poll, 700);
  poll();
}
function stopPolling() {
  if (timer) clearInterval(timer);
  timer = null;
}
let polling = false;
async function poll() {
  if (polling || !job.value) return;
  polling = true;
  try {
    const res = await axios.get(API + "/status/" + job.value);
    const before = st.logs.length;
    Object.assign(st, res.data);
    if (st.logs.length !== before) {
      nextTick(() => {
        if (logBox.value) logBox.value.scrollTop = logBox.value.scrollHeight;
      });
    }
    if (["done", "failed", "cancelled"].includes(st.state)) stopPolling();
  } catch (e: any) {
    if (e && e.response && e.response.status === 404) {
      stopPolling();
      sessionStorage.removeItem(JOB_KEY);
      job.value = "";
    }
  } finally {
    polling = false;
  }
}

async function cancel() {
  if (!job.value) return;
  try {
    await axios.post(API + "/cancel/" + job.value);
  } catch (e: any) {
    ElMessage.error(errorText(e));
  }
}

// ---- 실행 중 질문 -------------------------------------------------------
const question = computed(() => st.question);
const questionVisible = ref(false);
const questionAnswer = ref("");
let answeredId = 0;
watch(question, (q: any) => {
  if (q && q.id !== answeredId) {
    questionAnswer.value = "";
    questionVisible.value = true;
  } else if (!q) {
    questionVisible.value = false;
  }
});
async function sendAnswer(ok: boolean) {
  const q = question.value;
  if (!q) return;
  answeredId = q.id;
  questionVisible.value = false;
  try {
    await axios.post(API + "/answer/" + job.value, { id: q.id, selected: ok ? questionAnswer.value : "" });
  } catch (e: any) {
    ElMessage.error(errorText(e));
  }
}

// ---- 결과 버튼 ----------------------------------------------------------
function download() {
  if (!job.value) return;
  window.location.href = API + "/download/" + job.value;
}
function openHelp(row: any) {
  if (row.help) window.open(row.help, "_blank");
  else ElMessage.info("No help file for this rule.");
}
// 결과 복사 : 문서 첨부용. 화면의 결과표(Pass 포함, 화면 순서)를 색이 들어간 표로 복사한다.
//   Word·Excel·Outlook 에는 표(text/html)로, 메모장에는 탭으로 나뉜 글(text/plain)로 붙는다.
const KIND_COLOR: any = {
  error: ["#ff4d4d", "#ffffff"], check: ["#87cefa", "#111111"], warning: ["#ffe14d", "#111111"],
  skip: ["#bdbdbd", "#111111"], pass: ["#5fd35f", "#111111"],
};
function esc(s: any) {
  return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function copyResults() {
  const rows = sortedResults.value;
  const c = count.value;
  const title = "WDRC " + info.version + " · " + runName.value + (runAt.value ? " · 실행 " + runAt.value : "");
  const summary = [["Error", c.error], ["CHECK", c.check], ["Warning", c.warning], ["NOT CHECKED", c.skip], ["Pass", c.pass]]
    .filter((x: any) => x[1]).map((x: any) => x[0] + " " + x[1]).join(" · ");
  const font = "font-family:'맑은 고딕','Malgun Gothic',sans-serif;font-size:10pt;";
  const cell = "border:1px solid #999999;padding:2px 8px;";
  // 제목·요약도 표의 윗줄로 넣어 "표 하나"로 복사 (2026-12-11: 따로 넣으면 PowerPoint 가 글상자를 표 위에 겹쳐 놓음)
  let html = '<table style="border-collapse:collapse;' + font + '" cellspacing="0">';
  html += '<tr><td colspan="3" style="' + cell + font + 'font-size:12pt;font-weight:bold;" bgcolor="#ffffff">' + esc(title) + "</td></tr>";
  html += '<tr><td colspan="3" style="' + cell + font + 'font-size:12pt;font-weight:bold;" bgcolor="#ffffff">' + esc(summary) + "</td></tr>";
  html += "<tr>";
  for (const h of ["Rule", "Result", "Description"]) html += '<th style="' + cell + 'background:#f0f2f5;" bgcolor="#f0f2f5">' + h + "</th>";
  html += "</tr>";
  for (const r of rows) {
    const [bg, fg] = KIND_COLOR[r.kind] || ["#ffffff", "#111111"];
    html += "<tr>"
      + '<td style="' + cell + 'text-align:center;">' + esc(r.rule) + "</td>"
      + '<td style="' + cell + "text-align:center;font-weight:bold;background:" + bg + ";color:" + fg + ';" bgcolor="' + bg + '">' + esc(r.result) + "</td>"
      + '<td style="' + cell + '">' + esc(r.desc) + "</td></tr>";
  }
  html += "</table>";
  const text = [title, summary, "Rule\tResult\tDescription", ...rows.map((r: any) => r.rule + "\t" + r.result + "\t" + r.desc)].join("\n");

  // 사내 주소(http)에서는 navigator.clipboard 를 쓸 수 없어서 예전 방식(execCommand)으로 복사하되,
  // copy 이벤트에서 표(html)와 글(text)을 함께 넣는다
  const onCopy = (e: ClipboardEvent) => {
    if (!e.clipboardData) return;
    e.clipboardData.setData("text/html", html);
    e.clipboardData.setData("text/plain", text);
    e.preventDefault();
  };
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.style.position = "fixed";
  ta.style.left = "-9999px";
  document.body.appendChild(ta);
  ta.select();
  document.addEventListener("copy", onCopy);
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } finally {
    document.removeEventListener("copy", onCopy);
    document.body.removeChild(ta);
  }
  if (ok) ElMessage.success("결과 표를 복사했습니다. 문서에 Ctrl+V 로 붙여 넣으세요.");
  else ElMessage.error("복사하지 못했습니다.");
}

// 결과표에서 규칙 줄을 누르면 Error Output 에서 그 규칙 부분으로 이동하고 강조한다
function onRowClick(row: any) {
  if (!row || !row.rule) return;
  const rule = row.rule;
  const hits: number[] = [];
  let inBlock = false;
  st.logs.forEach((l: any, i: number) => {
    const t = String(l.text || "").trim();
    if (t.startsWith(rule) && !/[0-9A-Za-z]/.test(t.charAt(rule.length))) {
      hits.push(i);
      inBlock = true;
    } else if (inBlock && l.indent) {
      hits.push(i);   // 규칙 줄 아래의 "- 규칙 : …", "- 위반 위치 …" 줄
    } else {
      inBlock = false;
    }
  });
  logRule.value = hits.length ? rule : "";
  logHits.value = hits;
  if (!hits.length) {
    ElMessage.info(rule + " 은(는) Error Output 에 나온 내용이 없습니다.");
    return;
  }
  logVisible.value = true;
  nextTick(() => {
    const box = logBox.value;
    const el = box && (box.children[hits[0]] as HTMLElement);
    if (box && el) box.scrollTop = Math.max(0, el.offsetTop - 8);
  });
}

// ---- 도면 뷰어 ----------------------------------------------------------
const viewerVisible = ref(false);
const viewerRule = ref<any>(null);
const viewLoading = ref(false);
const viewLayers = ref<any[]>([]);
const canvas = ref<HTMLCanvasElement | null>(null);
const canvasBox = ref<HTMLElement | null>(null);
const coordText = ref("");
const measureOn = ref(false);
const measureText = ref("");
const errorBoxes = ref<number[][]>([]);
const errorIndex = ref(0);

let viewData: any = null; // 서버에서 받은 도형 (작업마다 한 번만 받는다)
let viewJob = "";
let scale = 1; // 화면 px / um
let offX = 0;
let offY = 0;
let dragging = false;
let moved = false;
let lastX = 0;
let lastY = 0;
let measurePts: number[][] = [];
let hoverPt: number[] | null = null;
let resizeObs: any = null;

function polyBox(rings: number[][]) {
  const h = rings[0];
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (let i = 0; i < h.length; i += 2) {
    if (h[i] < x0) x0 = h[i];
    if (h[i] > x1) x1 = h[i];
    if (h[i + 1] < y0) y0 = h[i + 1];
    if (h[i + 1] > y1) y1 = h[i + 1];
  }
  return [x0, y0, x1, y1];
}

function prepareLayers(data: any) {
  for (const L of data.layers) {
    const path = new Path2D();
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const rings of L.polys) {
      for (const r of rings) {
        path.moveTo(r[0], r[1]);
        for (let i = 2; i < r.length; i += 2) path.lineTo(r[i], r[i + 1]);
        path.closePath();
      }
      const b = polyBox(rings);
      if (b[0] < x0) x0 = b[0];
      if (b[1] < y0) y0 = b[1];
      if (b[2] > x1) x1 = b[2];
      if (b[3] > y1) y1 = b[3];
    }
    L.path = path;
    L.box = [x0, y0, x1, y1];
    L.on = true;
  }
}

async function openViewer(row: any) {
  if (!job.value || !st.has_view) return;
  viewerRule.value = row;
  viewerVisible.value = true;
  if (viewJob !== job.value || !viewData) {
    viewLoading.value = true;
    try {
      const res = await axios.get(API + "/view/" + job.value);
      prepareLayers(res.data);
      viewData = res.data;
      viewJob = job.value;
    } catch (e: any) {
      ElMessage.error("도면을 불러오지 못했습니다 : " + errorText(e));
      viewLoading.value = false;
      return;
    }
    viewLoading.value = false;
  }
  setupView();
}

function setupView() {
  if (!viewData) return;
  const row = viewerRule.value;
  // PC 프로그램과 같은 규칙 : 선택한 규칙의 에러 레이어 + 관련 레이어만 켠다
  // IDT[5] 는 결과 도면에 저장되지 않으므로, 5 가 관련 레이어이면 대신 "idt blocks" 를 켠다
  const related = row ? row.related.concat(row.related.includes("5") ? ["idt blocks"] : []) : [];
  for (const L of viewData.layers) L.on = !row || related.includes(L.name);
  viewLayers.value = viewData.layers;
  errorBoxes.value = [];
  errorIndex.value = 0;
  if (row) {
    const boxes: number[][] = [];
    for (const L of viewData.layers) {
      if (L.error && L.name === row.rule) for (const rings of L.polys) boxes.push(polyBox(rings));
    }
    // 위에서 아래로, 왼쪽에서 오른쪽으로
    boxes.sort((a, b) => b[3] - a[3] || a[0] - b[0]);
    errorBoxes.value = boxes;
  }
  measurePts = [];
  measureText.value = "";
  nextTick(() => {
    resizeCanvas();
    fitAll();
  });
}

function onViewerOpened() {
  if (canvasBox.value && !resizeObs && (window as any).ResizeObserver) {
    resizeObs = new (window as any).ResizeObserver(() => {
      resizeCanvas();
      draw();
    });
    resizeObs.observe(canvasBox.value);
  }
  resizeCanvas();
  if (viewData) fitAll();
}
function onViewerClosed() {
  if (resizeObs) resizeObs.disconnect();
  resizeObs = null;
  measureOn.value = false;
}

function resizeCanvas() {
  const c = canvas.value;
  const box = canvasBox.value;
  if (!c || !box) return;
  const dpr = window.devicePixelRatio || 1;
  const w = box.clientWidth;
  const h = box.clientHeight;
  if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) {
    c.width = Math.round(w * dpr);
    c.height = Math.round(h * dpr);
    c.style.width = w + "px";
    c.style.height = h + "px";
  }
}

function fitBox(b: number[], margin: number) {
  const box = canvasBox.value;
  if (!box) return;
  const w = box.clientWidth;
  const h = box.clientHeight;
  if (!w || !h) return;
  const bw = Math.max(b[2] - b[0], 1e-3);
  const bh = Math.max(b[3] - b[1], 1e-3);
  scale = Math.min(w / (bw * margin), h / (bh * margin));
  offX = w / 2 - ((b[0] + b[2]) / 2) * scale;
  offY = h / 2 + ((b[1] + b[3]) / 2) * scale;
  draw();
}

function fitAll() {
  if (!viewData) return;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const L of viewData.layers) {
    if (!L.on) continue;
    if (L.box[0] < x0) x0 = L.box[0];
    if (L.box[1] < y0) y0 = L.box[1];
    if (L.box[2] > x1) x1 = L.box[2];
    if (L.box[3] > y1) y1 = L.box[3];
  }
  if (x0 === Infinity) {
    x0 = -150; y0 = -100; x1 = 150; y1 = 100;
  }
  fitBox([x0, y0, x1, y1], 1.1);
}

function gotoError(step: number) {
  const n = errorBoxes.value.length;
  if (!n) return;
  errorIndex.value = (errorIndex.value + step + n) % n;
  const b = errorBoxes.value[errorIndex.value];
  // 에러 도형이 화면의 1/4 정도로 보이게, 너무 작은 도형은 주변 40um 까지
  const pad = Math.max(b[2] - b[0], b[3] - b[1], 10) * 1.5;
  fitBox([b[0] - pad, b[1] - pad, b[2] + pad, b[3] + pad], 1.0);
}

function setAllLayers(on: boolean) {
  for (const L of viewLayers.value) L.on = on;
  draw();
}

function draw() {
  const c = canvas.value;
  if (!c) return;
  const ctx = c.getContext("2d");
  if (!ctx) return;
  const dpr = window.devicePixelRatio || 1;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = "#212830"; // 오토캐드 기본 바탕색
  ctx.fillRect(0, 0, c.width, c.height);
  if (!viewData) return;

  // 도면 좌표(um, y 위쪽이 +) -> 화면 좌표
  ctx.setTransform(scale * dpr, 0, 0, -scale * dpr, offX * dpr, offY * dpr);
  ctx.lineWidth = 1 / scale;
  ctx.lineJoin = "round";
  for (const L of viewData.layers) {
    if (!L.on) continue;
    if (L.error) {
      ctx.globalAlpha = 0.4;
      ctx.fillStyle = L.color;
      ctx.fill(L.path, "evenodd");
      ctx.globalAlpha = 1;
    }
    ctx.strokeStyle = L.color;
    ctx.stroke(L.path);
  }

  // 여기부터는 화면 좌표로 그린다
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (errorBoxes.value.length) {
    const b = errorBoxes.value[errorIndex.value];
    const p0 = toScreen(b[0], b[3]);
    const p1 = toScreen(b[2], b[1]);
    ctx.strokeStyle = "#ffe600";
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 4]);
    ctx.strokeRect(p0[0] - 6, p0[1] - 6, p1[0] - p0[0] + 12, p1[1] - p0[1] + 12);
    ctx.setLineDash([]);
  }
  drawMeasure(ctx);
}

function toScreen(x: number, y: number) {
  return [x * scale + offX, -y * scale + offY];
}
function toWorld(sx: number, sy: number) {
  return [(sx - offX) / scale, (offY - sy) / scale];
}

function drawMeasure(ctx: CanvasRenderingContext2D) {
  const pts = measurePts.slice();
  if (measureOn.value && pts.length === 1 && hoverPt) pts.push(hoverPt);
  ctx.fillStyle = "#ffe600";
  ctx.strokeStyle = "#ffe600";
  ctx.lineWidth = 1.5;
  for (const p of pts) {
    const s = toScreen(p[0], p[1]);
    ctx.beginPath();
    ctx.arc(s[0], s[1], 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  if (pts.length === 2) {
    const a = toScreen(pts[0][0], pts[0][1]);
    const b = toScreen(pts[1][0], pts[1][1]);
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.stroke();
    const d = Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]);
    const label = d.toFixed(3) + " um";
    ctx.font = "bold 14px sans-serif";
    const tw = ctx.measureText(label).width;
    const mx = (a[0] + b[0]) / 2 + 8;
    const my = (a[1] + b[1]) / 2 - 8;
    ctx.fillStyle = "rgba(0,0,0,0.75)";
    ctx.fillRect(mx - 4, my - 15, tw + 8, 20);
    ctx.fillStyle = "#ffe600";
    ctx.fillText(label, mx, my);
  } else if (measureOn.value && hoverPt && pts.length === 0) {
    const s = toScreen(hoverPt[0], hoverPt[1]);
    ctx.beginPath();
    ctx.arc(s[0], s[1], 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

// 켜져 있는 레이어의 꼭짓점 중 마우스에서 10px 안쪽으로 가장 가까운 점
function snap(wx: number, wy: number) {
  if (!viewData) return [wx, wy];
  const lim = 10 / scale;
  let best = lim * lim;
  let bx = wx;
  let by = wy;
  for (const L of viewData.layers) {
    if (!L.on) continue;
    if (wx < L.box[0] - lim || wx > L.box[2] + lim || wy < L.box[1] - lim || wy > L.box[3] + lim) continue;
    for (const rings of L.polys) {
      for (const r of rings) {
        for (let i = 0; i < r.length; i += 2) {
          const dx = r[i] - wx;
          const dy = r[i + 1] - wy;
          const d = dx * dx + dy * dy;
          if (d < best) {
            best = d;
            bx = r[i];
            by = r[i + 1];
          }
        }
      }
    }
  }
  return [bx, by];
}

function toggleMeasure() {
  measureOn.value = !measureOn.value;
  measurePts = [];
  hoverPt = null;
  measureText.value = "";
  draw();
}

function mousePos(e: MouseEvent) {
  const r = (canvas.value as HTMLCanvasElement).getBoundingClientRect();
  return [e.clientX - r.left, e.clientY - r.top];
}
function onWheel(e: WheelEvent) {
  const [sx, sy] = mousePos(e);
  const [wx, wy] = toWorld(sx, sy);
  const f = e.deltaY < 0 ? 1.25 : 0.8;
  scale = Math.min(Math.max(scale * f, 1e-4), 1e5);
  offX = sx - wx * scale;
  offY = sy + wy * scale;
  draw();
}
function onMouseDown(e: MouseEvent) {
  if (e.button !== 0 && e.button !== 1) return;
  dragging = true;
  moved = false;
  [lastX, lastY] = mousePos(e);
}
function onMouseMove(e: MouseEvent) {
  const [sx, sy] = mousePos(e);
  if (dragging) {
    if (Math.abs(sx - lastX) + Math.abs(sy - lastY) > 2) moved = true;
    if (moved) {
      offX += sx - lastX;
      offY += sy - lastY;
      lastX = sx;
      lastY = sy;
      draw();
    }
  }
  const [wx, wy] = toWorld(sx, sy);
  coordText.value = "X " + wx.toFixed(2) + "  Y " + wy.toFixed(2) + " um";
  if (measureOn.value && !moved) {
    hoverPt = snap(wx, wy);
    draw();
  }
}
function onMouseUp(e: MouseEvent) {
  if (!dragging) return;
  dragging = false;
  if (moved || e.type !== "mouseup" || !measureOn.value) return;
  const [sx, sy] = mousePos(e);
  const [wx, wy] = toWorld(sx, sy);
  const p = snap(wx, wy);
  if (measurePts.length >= 2) measurePts = [];
  measurePts.push(p);
  if (measurePts.length === 2) {
    const dx = measurePts[1][0] - measurePts[0][0];
    const dy = measurePts[1][1] - measurePts[0][1];
    measureText.value = "거리 " + Math.hypot(dx, dy).toFixed(3) + " um  (ΔX " + Math.abs(dx).toFixed(3) + ", ΔY " + Math.abs(dy).toFixed(3) + ")";
  } else {
    measureText.value = "두 번째 점을 클릭하세요";
  }
  draw();
}

onMounted(async () => {
  await loadInfo();
  // 다른 메뉴에 다녀와도 마지막 결과를 다시 보여 준다
  try {
    const saved = JSON.parse(sessionStorage.getItem(JOB_KEY) || "null");
    if (saved && saved.job) {
      job.value = saved.job;
      runName.value = saved.name || "";
      runAt.value = saved.at || "";
      startPolling();
    }
  } catch (e) {
    sessionStorage.removeItem(JOB_KEY);
  }
});
onBeforeUnmount(() => {
  stopPolling();
  if (resizeObs) resizeObs.disconnect();
});
</script>

<style scoped>
.drc-page {
  padding: 12px 16px;
  height: 100%;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  min-height: 0;
}
.drc-head {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 10px;
}
.drc-title {
  font-size: 20px;
  font-weight: 700;
}
.drc-server-error {
  color: #d92b2b;
  font-weight: 600;
}
.drc-body {
  display: flex;
  gap: 14px;
  align-items: flex-start;
  flex: 1;
  min-height: 0;
}
.drc-card {
  background: #fff;
  border: 1px solid #e4e7ed;
  border-radius: 10px;
  padding: 14px;
  box-sizing: border-box;
}
.drc-left {
  width: 380px;
  flex: none;
}
.drc-right {
  flex: 1;
  min-width: 0;
  container-type: inline-size;
}
.drc-drop {
  padding: 6px 0;
  color: #555;
  word-break: break-all;
}
.drc-sub {
  color: #888;
  font-size: 12px;
  font-weight: normal;
}
.drc-form {
  margin-top: 12px;
}
.drc-form :deep(.el-form-item) {
  margin-bottom: 12px;
}
.drc-row {
  display: flex;
  gap: 10px;
}
.drc-grow {
  flex: 1;
}
.drc-hint {
  color: #888;
  font-size: 12px;
  line-height: 1.5;
  margin-top: 4px;
  width: 100%;
}
.drc-need {
  color: #d97a00;
}
.drc-warn {
  color: #d92b2b;
  font-weight: 700;
  width: 100%;
}
.drc-buttons {
  display: flex;
  gap: 8px;
  margin-top: 4px;
}
.drc-buttons .el-button:first-child {
  flex: 1;
}
.drc-progress {
  margin-top: 14px;
}
.drc-state {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  margin-bottom: 4px;
}
.drc-error-text {
  color: #d92b2b;
  font-size: 12px;
  white-space: pre-wrap;
  margin-top: 6px;
}
.drc-keep {
  margin-top: 12px;
}
.drc-result-head {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.drc-section {
  font-size: 16px;
  font-weight: 700;
}
.drc-result-buttons {
  display: flex;
  align-items: center;
  gap: 4px;
  margin: 10px 0;
  flex-wrap: wrap;
}
.drc-hidepass {
  margin-left: 12px;
}
.drc-table {
  width: 100%;
}
.drc-badge {
  display: inline-block;
  min-width: 120px;
  padding: 1px 8px;
  border-radius: 4px;
  font-weight: 600;
  color: #111;
}
.drc-error {
  background: #ff4d4d;
  color: #fff;
}
.drc-check {
  background: #87cefa;
}
.drc-warning {
  background: #ffe14d;
}
.drc-skip {
  background: #bdbdbd;
}
.drc-pass {
  background: #5fd35f;
}
.drc-explain {
  padding: 6px 14px 6px 40px;
  line-height: 1.7;
}
.drc-explain-title {
  font-weight: 700;
}
.drc-log {
  position: relative;
  flex: 1;
  min-height: 0;
  margin-top: 6px;
  border: 1px solid #e4e7ed;
  border-radius: 6px;
  padding: 8px 10px;
  overflow: auto;
  font-size: 13px;
  line-height: 1.55;
  word-break: break-all;
  white-space: pre-wrap;
  background: #fafafa;
}
.drc-question {
  white-space: pre-wrap;
  line-height: 1.6;
  margin-bottom: 12px;
}
.drc-question-items {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}
.drc-note {
  max-height: 65vh;
  overflow: auto;
  white-space: pre-wrap;
  font-size: 13px;
  line-height: 1.6;
  tab-size: 4;
  font-family: inherit;
}
.drc-viewer-head {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  padding-right: 30px;
}
.drc-coord {
  color: #666;
  font-family: Consolas, monospace;
  min-width: 220px;
}
.drc-measure {
  color: #b36b00;
  font-weight: 700;
}
.drc-viewer {
  display: flex;
  height: calc(100vh - 110px);
  gap: 10px;
}
.drc-canvas-box {
  flex: 1;
  min-width: 0;
  position: relative;
  background: #212830;
  border-radius: 6px;
  overflow: hidden;
}
.drc-canvas-box canvas {
  display: block;
  cursor: crosshair;
}
.drc-view-loading {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
}
.drc-view-help {
  position: absolute;
  left: 10px;
  bottom: 8px;
  color: #9aa4b1;
  font-size: 12px;
  pointer-events: none;
}
.drc-layers {
  width: 230px;
  flex: none;
  display: flex;
  flex-direction: column;
  border: 1px solid #e4e7ed;
  border-radius: 6px;
  min-height: 0;
}
.drc-layers-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 6px 10px;
  border-bottom: 1px solid #e4e7ed;
}
.drc-layers-list {
  overflow: auto;
  padding: 6px 10px;
  flex: 1;
}
.drc-layer {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  line-height: 1.9;
  cursor: pointer;
  white-space: nowrap;
}
.drc-swatch {
  width: 14px;
  height: 14px;
  border: 1px solid #999;
  flex: none;
  background-clip: padding-box;
}
.drc-layer-error {
  color: #c400c4;
  font-weight: 700;
}
</style>

<style>
/* 결과표 | Error Output 나란히. 결과 영역이 좁으면(1150px 미만) 위아래로, Error Output 이 위.
   (@container 는 scoped 에서 처리가 불확실해 전역에 둔다. 이름은 모두 drc- 로 시작) */
.drc-split {
  display: grid;
  grid-template-columns: minmax(0, 11fr) minmax(0, 9fr);
  gap: 12px;
  height: max(440px, calc(100vh - 300px));
}
.drc-split.drc-split-nolog {
  grid-template-columns: minmax(0, 1fr);
}
.drc-pane {
  min-height: 0;
  min-width: 0;
  display: flex;
  flex-direction: column;
}
.drc-log .drc-log-hit {
  background: #fff1b8;
}
@container (max-width: 1150px) {
  .drc-split {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: 260px 520px;
    height: auto;
  }
  .drc-split.drc-split-nolog {
    grid-template-rows: 520px;
  }
  .drc-pane-log {
    order: -1;
  }
}
/* 결과표 줄 색 (el-table 줄에는 scoped 가 닿지 않아 전역으로 둔다) */
.drc-table .drc-row-error > td.el-table__cell {
  background: #fff3f3;
}
.drc-table .drc-row-warning > td.el-table__cell {
  background: #fffbe6;
}
.drc-viewer-dialog .el-dialog__body {
  padding-top: 6px;
}
</style>

<template>
  <div class="w25-page">
    <!-- 머리 -->
    <div class="w25-head">
      <span class="w25-title">WIFEM 25dy 입력파일 생성기</span>
      <el-tag v-if="info.version" type="info" effect="plain">{{ info.version }}</el-tag>
      <el-button link type="primary" :disabled="!info.changelog" @click="noteVisible = true">변경 이력</el-button>
      <span v-if="serverError" class="w25-server-error">25dy 서버에 연결할 수 없습니다. ({{ serverError }})</span>
    </div>

    <!-- 버튼 줄 (PC 프로그램 아래쪽 버튼과 같은 기능) -->
    <div class="w25-toolbar">
      <el-button @click="pickRsm" :disabled="!ready">Load rsm3</el-button>
      <el-button @click="pickProject" :disabled="!ready">Load Project</el-button>
      <el-button @click="saveProject" :disabled="!ready">Save Project</el-button>
      <el-button type="primary" @click="generateAll" :loading="generating" :disabled="!ready">Generate All 25dy File</el-button>
      <el-button type="success" @click="openSendChoice" :disabled="!ready">Send to Server &amp; Get Results</el-button>
      <span class="w25-status" :style="{ color: status.color }">{{ status.text }}</span>
      <input ref="rsmInput" type="file" accept=".rsm3" style="display: none" @change="onRsmPicked" />
      <input ref="projectInput" type="file" accept=".json" style="display: none" @change="onProjectPicked" />
      <input ref="sendInput" type="file" accept=".25dy" multiple style="display: none" @change="onSendPicked" />
    </div>

    <div class="w25-body" v-if="ready">
      <!-- 왼쪽 : 입력 -->
      <div class="w25-left">
        <div class="w25-card">
          <div class="w25-card-title">1. 공통 기술 선택</div>
          <span class="w25-lbl">Filter_Tech:</span>
          <el-select v-model="tech" style="width: 110px" @change="onTechChange">
            <el-option label="TS" value="TS" />
            <el-option label="HS" value="HS" />
          </el-select>
        </div>

        <div class="w25-card">
          <div class="w25-card-title">2. 공통 제조 조건 ({{ tech }})</div>
          <div class="w25-grid">
            <div v-for="f in fabFields" :key="tech + f.key" class="w25-cell">
              <span class="w25-lbl" :class="{ 'w25-empty-lbl': isEmptyFab(f.key) }">{{ f.key }}:</span>
              <el-input v-model="fab[fabKey(f.key)]" size="small" class="w25-in" :class="{ 'w25-empty': isEmptyFab(f.key) }" />
              <span class="w25-unit">{{ f.unit }}</span>
            </div>
          </div>
        </div>

        <div class="w25-card">
          <div class="w25-card-title">
            3. 개별 공진기 입력/수정
            <span class="w25-lbl" style="margin-left: 16px">PST_Type:</span>
            <el-select v-model="entry.PST_Type" size="small" style="width: 130px" @change="onPstChange">
              <el-option v-for="p in pstTypes" :key="p" :label="p" :value="p" />
            </el-select>
            <el-button size="small" style="margin-left: auto" @click="drawPreview" :loading="previewing">Draw Preview ➔</el-button>
          </div>

          <!-- 주파수 -->
          <div class="w25-grid">
            <div class="w25-cell">
              <span class="w25-lbl" :class="{ 'w25-empty-lbl': isEmptyEntry('Fstart') }">Fstart:</span>
              <el-input :model-value="entry.Fstart_src" size="small" class="w25-src" readonly title="rsm3 원래 값" />
              <el-input v-model="entry.Fstart.single" size="small" class="w25-in-half" :class="{ 'w25-empty': isEmptyEntry('Fstart') }" @input="onFreqChanged" />
              <span class="w25-unit">MHz</span>
            </div>
            <div class="w25-cell">
              <span class="w25-lbl" :class="{ 'w25-empty-lbl': isEmptyEntry('Fend') }">Fend:</span>
              <el-input :model-value="entry.Fend_src" size="small" class="w25-src" readonly title="rsm3 원래 값" />
              <el-input v-model="entry.Fend.single" size="small" class="w25-in-half" :class="{ 'w25-empty': isEmptyEntry('Fend') }" @input="onFreqChanged" />
              <span class="w25-unit">MHz</span>
            </div>
            <div class="w25-cell">
              <span class="w25-lbl">Nfreq:</span>
              <el-input :model-value="entry.Nfreq.single" size="small" class="w25-in" readonly :class="nfreqBad ? 'w25-bad' : 'w25-ro'" />
              <span class="w25-unit">steps</span>
            </div>
            <div class="w25-cell">
              <span class="w25-lbl" :class="{ 'w25-empty-lbl': isEmptyEntry('Fstep') }">Fstep:</span>
              <el-input v-model="entry.Fstep.single" size="small" class="w25-in" :class="{ 'w25-empty': isEmptyEntry('Fstep') }" @input="onFreqChanged" />
              <span class="w25-unit">MHz</span>
            </div>
          </div>

          <!-- 설계 항목 -->
          <div class="w25-grid">
            <template v-for="f in rules.design_fields" :key="f.key">
              <div v-if="isVisible(f.key)" class="w25-cell">
                <span class="w25-lbl" :class="{ 'w25-empty-lbl': isEmptyEntry(f.key) }">
                  {{ f.key }}:
                  <el-checkbox
                    v-if="doeEligible(f.key)"
                    v-model="entry[f.key].is_doe"
                    size="small"
                    class="w25-doe-chk"
                    title="DOE"
                    @change="(v: any) => onDoeToggle(f.key, v)"
                  />
                </span>
                <template v-if="entry[f.key].is_doe">
                  <span class="w25-doe">
                    Min <el-input v-model="entry[f.key].min" size="small" />
                    Step <el-input v-model="entry[f.key].step" size="small" />
                    Max <el-input v-model="entry[f.key].max" size="small" />
                  </span>
                </template>
                <el-input
                  v-else
                  v-model="entry[f.key].single"
                  size="small"
                  class="w25-in"
                  :readonly="isReadonly(f.key)"
                  :class="{ 'w25-empty': isEmptyEntry(f.key), 'w25-ro': isReadonly(f.key) }"
                />
                <span class="w25-unit">{{ f.unit }}</span>
              </div>
            </template>
          </div>
          <div class="w25-center">
            <el-button type="primary" plain @click="addUpdateResonator">Add/Update Resonator -&gt;</el-button>
          </div>
        </div>

        <div class="w25-card">
          <div class="w25-card-title">4. 개별 공진기 목록 ({{ list.length }})</div>
          <div class="w25-list-wrap">
            <div class="w25-list">
              <div
                v-for="(r, i) in list"
                :key="i"
                class="w25-list-row"
                :class="{ 'w25-sel': i === editingIndex }"
                @click="selectResonator(i)"
              >
                {{ resoName(r) || "NoName" }} ({{ r.PST_Type || "N/A" }})
              </div>
              <div v-if="!list.length" class="w25-sub">비어 있음</div>
            </div>
            <div class="w25-list-btns">
              <el-button size="small" @click="removeResonator">Remove Selected</el-button>
              <el-button size="small" @click="clearAll" style="margin-left: 0">Clear All</el-button>
            </div>
          </div>
        </div>
      </div>

      <!-- 오른쪽 : 미리보기 + 작업 -->
      <div class="w25-right">
        <div class="w25-card">
          <div class="w25-card-title">5. 구조 미리보기 (Preview)</div>
          <div class="w25-preview">
            <el-image v-if="previewUrl" :src="previewUrl" :preview-src-list="[previewUrl]" fit="contain" style="width: 100%; height: 100%" />
            <div v-else class="w25-sub">Draw Preview ➔ 를 누르면 그림이 나옵니다. 그림을 누르면 크게 볼 수 있습니다.</div>
          </div>
        </div>

        <div class="w25-card">
          <div class="w25-card-title">
            작업 목록 (내 계정 기록, 7일 보관)
            <el-button link type="primary" size="small" style="margin-left: auto" @click="refreshJobs">새로고침</el-button>
          </div>
          <el-table :data="jobs" size="small" max-height="360" empty-text="아직 없음">
            <el-table-column label="시각" width="88">
              <template #default="{ row }">{{ shortTime(row.created) }}</template>
            </el-table-column>
            <el-table-column label="내용" min-width="110">
              <template #default="{ row }">
                <span>{{ row.kind === "upload" ? "직접 전송" : "생성" }} {{ row.files.length }}개</span>
                <div class="w25-sub" :title="(row.names || []).join(', ')">{{ (row.names || row.files).slice(0, 3).join(", ") }}</div>
              </template>
            </el-table-column>
            <el-table-column label="상태" min-width="130">
              <template #default="{ row }">
                <span :class="phaseClass(row)">{{ phaseText(row) }}</span>
                <el-progress v-if="row.running" :percentage="pct(row)" :stroke-width="6" :show-text="false" />
              </template>
            </el-table-column>
            <el-table-column label="" width="150">
              <template #default="{ row }">
                <el-button link size="small" type="primary" v-if="row.files.length" @click="openJob(row)">파일</el-button>
                <el-button link size="small" type="success" v-if="canSend(row)" @click="sendJob(row.job)">보내기</el-button>
                <el-button link size="small" type="primary" v-if="row.phase && row.kind !== undefined && row.phase !== 'generated'" @click="openProgress(row.job)">진행</el-button>
                <el-button link size="small" type="primary" v-if="row.results.length" @click="download(API + '/results/' + row.job)">결과</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
    </div>

    <!-- 선택 창 (PC 의 ChoiceDialog) -->
    <el-dialog v-model="choice.visible" :title="choice.title" width="440px" :close-on-click-modal="false" @closed="onChoiceClosed">
      <div class="w25-pre">{{ choice.prompt }}</div>
      <el-radio-group v-model="choice.value" class="w25-choice">
        <el-radio v-for="c in choice.options" :key="c" :value="c" :label="c">{{ c }}</el-radio>
      </el-radio-group>
      <template #footer>
        <el-button @click="choice.visible = false">Cancel</el-button>
        <el-button type="primary" @click="choiceOk">OK</el-button>
      </template>
    </el-dialog>

    <!-- 생성 결과 / 파일 목록 -->
    <el-dialog v-model="jobDlg.visible" :title="jobDlg.title" width="760px">
      <div v-if="jobDlg.message" class="w25-pre" :class="jobDlg.ok ? 'w25-ok' : 'w25-err'">{{ jobDlg.message }}</div>
      <el-table v-if="jobDlg.files.length" :data="jobDlg.files.map((n: string) => ({ n }))" size="small" max-height="360" style="margin-top: 8px">
        <el-table-column label="파일" prop="n" />
        <el-table-column label="" width="140">
          <template #default="{ row }">
            <el-button link size="small" type="primary" @click="viewFile(jobDlg.job, row.n)">보기</el-button>
            <el-button link size="small" type="primary" @click="download(fileUrl(jobDlg.job, row.n, true))">받기</el-button>
          </template>
        </el-table-column>
      </el-table>
      <template #footer>
        <el-button v-if="jobDlg.files.length" @click="download(API + '/zip/' + jobDlg.job)">전체 zip 받기</el-button>
        <el-button v-if="jobDlg.files.length && canSendId(jobDlg.job)" type="success" @click="sendJob(jobDlg.job)">이 파일들을 서버로 보내기</el-button>
        <el-button type="primary" @click="jobDlg.visible = false">닫기</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="viewer.visible" :title="viewer.name" width="900px">
      <pre class="w25-note">{{ viewer.text }}</pre>
    </el-dialog>

    <!-- 서버 전송 진행 (PC 의 ServerProgressDialog) -->
    <el-dialog v-model="prog.visible" title="서버 전송 / 결과 수신" width="620px">
      <div v-if="prog.st">
        <div class="w25-prog-title" :class="progClass">{{ prog.st.text || "준비 중..." }}</div>
        <el-progress :percentage="pct(prog.st)" :status="prog.st.phase === 'done' ? (prog.st.ok ? 'success' : 'exception') : undefined" />
        <div class="w25-sub">{{ prog.st.detail }}</div>
        <div class="w25-sub" v-if="prog.st.running">
          창을 닫아도 서버가 계속 기다려 결과를 받아 둡니다. 다음에 같은 계정으로 접속하면(다른 PC 도 됨) 오른쪽 작업 목록의 "결과"로 받을 수 있습니다. (7일 보관)
        </div>
        <div v-if="prog.st.errors && Object.keys(prog.st.errors).length" class="w25-errbox">
          <div class="w25-errbox-title">오류 내용 ({{ Object.keys(prog.st.errors).length }}건)</div>
          <div v-for="(m, n) in prog.st.errors" :key="n">
            <b class="w25-err">{{ n }}</b>
            <div class="w25-pre">{{ m }}</div>
          </div>
        </div>
      </div>
      <template #footer>
        <el-button v-if="prog.st && prog.st.running" @click="stopJob(prog.job)">결과 기다리기 멈추기</el-button>
        <el-button v-if="prog.st && prog.st.results && prog.st.results.length" type="success" @click="download(API + '/results/' + prog.job)">
          결과 zip 받기 ({{ prog.st.results.length }}개)
        </el-button>
        <el-button type="primary" @click="prog.visible = false">닫기</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="noteVisible" title="25dy 생성기 변경 이력" width="900px">
      <pre class="w25-note">{{ info.changelog }}</pre>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
/**
 * WIFEM 25dy 입력파일 생성기 웹 화면
 * - 25dy 서버(w25_server/server.py)의 /w25_api 를 부른다. (vite.config.ts proxy 에 "/w25_api" 필요)
 * - PC 프로그램(generator_ui.py)과 같은 화면/동작. 공진기 값은 PC 'Save Project' JSON 과 같은 모양으로 들고 있어
 *   PC 에서 저장한 프로젝트를 웹에서 열 수 있고, 반대도 된다.
 * - 입력 중인 내용은 이 브라우저에 자동 저장된다(새로고침해도 남음).
 */
import { ref, reactive, computed, onMounted, onBeforeUnmount, watch } from "vue";
import axios from "axios";
import { ElMessage, ElMessageBox } from "element-plus";

const API = "/w25_api";
const DRAFT_KEY = "w25_draft_v1";
const JOBS_KEY = "w25_jobs_v1";

const info = reactive<any>({ version: "", changelog: "", rules: null });
const serverError = ref("");
const ready = computed(() => !!info.rules);
const rules = computed<any>(() => info.rules || { design_fields: [], fab_fields: { TS: [], HS: [] } });

const tech = ref("TS");
const fab = reactive<any>({});
const entry = reactive<any>({});
const list = ref<any[]>([]);
const editingIndex = ref<number | null>(null);
const highlight = ref(false);
const status = reactive({ text: "모든 값을 입력하세요.", color: "#303133" });

const previewUrl = ref("");
const previewing = ref(false);
const generating = ref(false);
const noteVisible = ref(false);

const rsmInput = ref<HTMLInputElement | null>(null);
const projectInput = ref<HTMLInputElement | null>(null);
const sendInput = ref<HTMLInputElement | null>(null);

function user() {
  return localStorage.getItem("id") || localStorage.getItem("ms_username") || "";
}
function setStatus(text: string, color = "#303133") {
  status.text = text;
  status.color = color;
}
function errText(e: any) {
  return e?.response?.data?.detail || e?.message || String(e);
}

// ------------------------------------------------------------ 칸 구성
const fabFields = computed(() => rules.value.fab_fields[tech.value === "TS" ? "TS" : "HS"]);
const pstTypes = computed<string[]>(() => (info.rules ? info.rules.pst_types[tech.value] : []));
const fabGroup = computed(() => (tech.value === "TS" ? "TS_Fab" : "HS_Fab"));
function fabKey(k: string) {
  return fabGroup.value + "." + k;
}

function emptyDesign() {
  return { is_doe: false, single: "", min: "", step: "", max: "" };
}
// PC _gather_entry_fields(for_saving=True) 와 같은 키 순서로 만든다
function blankEntry(pst = "") {
  const e: any = { PST_Type: pst, Fstart_src: "", Fend_src: "" };
  for (const k of ["Fstart", "Fend", "Nfreq", "Fstep"]) e[k] = { is_doe: false, single: "" };
  for (const f of rules.value.design_fields) e[f.key] = emptyDesign();
  return e;
}
function resetEntry(pst = "") {
  const b = blankEntry(pst);
  for (const k of Object.keys(entry)) delete entry[k];
  Object.assign(entry, b);
}
function initFab() {
  for (const g of ["TS", "HS"]) {
    for (const f of rules.value.fab_fields[g]) {
      const k = (g === "TS" ? "TS_Fab." : "HS_Fab.") + f.key;
      if (!(k in fab)) fab[k] = "";
    }
  }
}

function isVisible(key: string) {
  const toggles: string[] = rules.value.toggle_fields || [];
  if (!toggles.includes(key)) return true;
  const vis: string[] = rules.value.visible_rules[entry.PST_Type] || [];
  if (key === "Dummy" && tech.value === "TS") return false;
  return vis.includes(key);
}
function doeEligible(key: string) {
  return (rules.value.doe_rules[entry.PST_Type] || []).includes(key);
}
function isReadonly(key: string) {
  return (rules.value.readonly_fields || []).includes(key);
}

// 빈 칸 빨간 표시 (PC: rsm3 를 불러온 뒤부터, 목록에서 공진기를 고르면 꺼짐)
function isEmptyFab(k: string) {
  return highlight.value && String(fab[fabKey(k)] ?? "").trim() === "";
}
function isEmptyEntry(k: string) {
  if (!highlight.value || !entry[k]) return false;
  if (isReadonly(k) || !isVisible(k) || entry[k].is_doe) return false;
  return String(entry[k].single ?? "").trim() === "";
}

// ------------------------------------------------------------ PC 동작 옮김
function onTechChange() {
  // _on_filter_tech_select
  if (!pstTypes.value.includes(entry.PST_Type)) entry.PST_Type = pstTypes.value[0] || "";
  onPstChange();
}
function onPstChange() {
  // _on_pst_type_select_entry : PST_Type 이 바뀌면 DOE 체크를 모두 끈다
  for (const f of rules.value.design_fields) if (entry[f.key]) entry[f.key].is_doe = false;
}
function onDoeToggle(key: string, v: any) {
  if (v && (rules.value.doe_under_development || []).includes(key)) {
    ElMessageBox.alert(`${key} DOE 기능은 현재 개발 진행 중입니다.`, "개발 진행 중", { type: "warning" });
    entry[key].is_doe = false;
  }
}

// Python round() 와 같게 (0.5 는 짝수 쪽으로)
function pyRound(x: number) {
  const f = Math.floor(x);
  const d = x - f;
  if (d === 0.5) return f % 2 === 0 ? f : f + 1;
  return Math.round(x);
}
function pyFloat(s: any): number | null {
  const t = String(s ?? "").trim();
  if (t === "") return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}
function defaultFstep(fstart: number | null) {
  return fstart !== null && fstart >= 1600 ? 0.5 : 0.25;
}
const nfreqBad = computed(() => {
  const n = pyFloat(entry.Nfreq?.single);
  return n !== null && n <= 0;
});
function onFreqChanged() {
  // _on_freq_edit_changed
  const fs = pyFloat(entry.Fstart.single);
  const fe = pyFloat(entry.Fend.single);
  if (fs === null || fe === null) {
    entry.Nfreq.single = "";
    return;
  }
  let step = pyFloat(entry.Fstep.single);
  if (step === null || step <= 0) step = defaultFstep(fs);
  const n = pyRound((fe - fs) / step) + 1;
  entry.Nfreq.single = String(n);
  if (n <= 0) setStatus(`경고: Nfreq=${n} (Fstart ≥ Fend). 주파수 값을 확인하세요.`, "#d92b2b");
}

function resoName(r: any) {
  const n = r?.Name;
  return String(n && typeof n === "object" ? n.single ?? "" : n ?? "").trim();
}

function snapshotEntry() {
  return JSON.parse(JSON.stringify(entry));
}

function saveCurrentToList(preferSelected: boolean) {
  // _save_current_resonator_to_list
  const data = snapshotEntry();
  const name = resoName(data);
  if (!name) throw new Error("공진기의 'Name'은 필수입니다.");
  const sameIdx = list.value.findIndex((r) => resoName(r) === name);
  let target: number | null = null;
  const ei = editingIndex.value;
  if (preferSelected && ei !== null && ei >= 0 && ei < list.value.length) {
    const selName = resoName(list.value[ei]);
    if (sameIdx < 0 || sameIdx === ei || selName === name) target = ei;
  }
  if (target === null && sameIdx >= 0) target = sameIdx;
  if (target === null) {
    list.value.push(data);
    return { action: "added", data };
  }
  list.value[target] = data;
  return { action: "updated", data };
}

function addUpdateResonator() {
  try {
    const { action, data } = saveCurrentToList(false);
    editingIndex.value = null;
    setStatus(`공진기 '${resoName(data)}' ${action === "updated" ? "업데이트됨" : "추가됨"}`, action === "updated" ? "#409eff" : "#67c23a");
  } catch (e: any) {
    ElMessageBox.alert(e.message, "오류", { type: "error" });
  }
}

function populateEntry(data: any) {
  // _populate_entry_fields
  if (data.PST_Type) entry.PST_Type = data.PST_Type;
  onPstChange();
  entry.Fstart_src = data.Fstart_src ?? "";
  entry.Fend_src = data.Fend_src ?? "";
  for (const k of ["Fstart", "Fend", "Nfreq", "Fstep"]) {
    const v = data[k];
    entry[k] = { is_doe: false, single: String(v && typeof v === "object" ? v.single ?? "" : v ?? "") };
  }
  for (const f of rules.value.design_fields) {
    const v = data[f.key];
    const d = emptyDesign();
    if (v && typeof v === "object") {
      d.single = String(v.single ?? "");
      d.min = String(v.min ?? "");
      d.step = String(v.step ?? "");
      d.max = String(v.max ?? "");
      d.is_doe = !!v.is_doe;
    } else {
      d.single = String(v ?? "");
    }
    entry[f.key] = d;
    if (d.is_doe) onDoeToggle(f.key, true);
  }
  onFreqChanged();
}

function selectResonator(i: number) {
  editingIndex.value = i;
  highlight.value = false;
  populateEntry(list.value[i]);
  setStatus(`'${resoName(list.value[i])}' 편집 중...`);
}

function removeResonator() {
  const i = editingIndex.value;
  if (i === null || i < 0 || i >= list.value.length) {
    ElMessageBox.alert("삭제할 공진기를 목록에서 선택하세요.", "선택 안됨", { type: "warning" });
    return;
  }
  const [d] = list.value.splice(i, 1);
  editingIndex.value = null;
  setStatus(`공진기 '${resoName(d)}' 삭제됨`, "#e6a23c");
}

async function clearAll() {
  try {
    await ElMessageBox.confirm("정말로 목록의 모든 공진기를 삭제하시겠습니까?", "전체 삭제", { type: "warning" });
  } catch {
    return;
  }
  list.value = [];
  editingIndex.value = null;
  setStatus("모든 공진기 삭제됨", "#e6a23c");
}

// ------------------------------------------------------------ 선택 창
const choice = reactive<any>({ visible: false, title: "", prompt: "", options: [], value: "", resolve: null, answered: false });
function ask(title: string, prompt: string, options: string[]): Promise<string | null> {
  return new Promise((resolve) => {
    Object.assign(choice, { visible: true, title, prompt, options, value: options[0], resolve, answered: false });
  });
}
function choiceOk() {
  choice.answered = true;
  const r = choice.resolve;
  choice.visible = false;
  r && r(choice.value);
  choice.resolve = null;
}
function onChoiceClosed() {
  if (choice.resolve) {
    choice.resolve(null);
    choice.resolve = null;
  }
}

// ------------------------------------------------------------ rsm3
function pickRsm() {
  rsmInput.value && (rsmInput.value.value = "", rsmInput.value.click());
}
async function postRsm(file: File, t: string) {
  const fd = new FormData();
  fd.append("file", file);
  fd.append("tech", t);
  return (await axios.post(API + "/rsm", fd)).data;
}
async function onRsmPicked(ev: Event) {
  const file = (ev.target as HTMLInputElement).files?.[0];
  if (!file) return;
  try {
    let r = await postRsm(file, "");
    let detected = r.tech;
    if (r.need_tech) {
      const t = await ask("Filter_Tech 선택", "RSM에서 Filter_Tech를 자동 판별하지 못했습니다.\nFilter_Tech를 선택해 주세요.", ["TS", "HS"]);
      if (!t) {
        setStatus("Load rsm3 취소됨", "#e6a23c");
        return;
      }
      detected = t;
    }
    const choices = detected === "TS" ? ["Metal", "Hammer", "Hammer+DOT"] : ["MPST", "DPST", "Hammer"];
    const pst = await ask("PST_Type 선택", `RSM에서 PST_Type은 판별할 수 없습니다.\n${detected}용 PST_Type을 선택해 주세요.`, choices);
    if (!pst) {
      setStatus("PST_Type 선택 취소로 Load rsm3 중단", "#e6a23c");
      return;
    }
    if (r.need_tech) r = await postRsm(file, detected);
    // PC 순서: PST_Type 지정 -> Filter_Tech 지정 -> 칸 비우고 채우기
    entry.PST_Type = pst;
    onPstChange();
    tech.value = r.tech;
    onTechChange();
    for (const [k, v] of Object.entries(r.fill.fab)) fab[k] = v;
    for (const [k, v] of Object.entries(r.fill.entry)) if (entry[k]) entry[k].single = v;
    entry.Fstart_src = r.fill.src.Fstart;
    entry.Fend_src = r.fill.src.Fend;
    onFreqChanged();
    highlight.value = true;
    setStatus(`RSM 불러오기 완료: ${file.name}`, "#409eff");
    if (r.warning) {
      await ElMessageBox.alert(r.warning, "주파수 경고", { type: "warning" }).catch(() => {});
      setStatus(`경고: FS(${r.fill.src.Fstart}) ≥ FP(${r.fill.src.Fend}) — 주파수 확인 필요`, "#d92b2b");
    }
    ElMessageBox.alert("RSM 파일에서 주요 항목을 불러왔습니다.\n나머지 수동 항목을 확인한 뒤 Add/Update Resonator를 눌러 주세요.", "RSM 불러오기 성공", {
      type: "success",
    }).catch(() => {});
  } catch (e: any) {
    ElMessageBox.alert(errText(e), "RSM 불러오기 실패", { type: "error" });
  }
}

// ------------------------------------------------------------ 프로젝트 저장/열기 (PC 와 같은 JSON)
function projectPayload() {
  const raw: any = {};
  for (const k of Object.keys(fab)) raw[k] = fab[k];
  return { Filter_Tech: tech.value, Common_Fab_Data_Raw: raw, Resonator_List: JSON.parse(JSON.stringify(list.value)) };
}
async function saveProject() {
  let name = "";
  try {
    const now = new Date();
    const p = (n: number) => String(n).padStart(2, "0");
    const def = `25dy_project_${now.getFullYear()}${p(now.getMonth() + 1)}${p(now.getDate())}_${p(now.getHours())}${p(now.getMinutes())}`;
    const r: any = await ElMessageBox.prompt("저장할 파일 이름", "프로젝트 저장하기", { inputValue: def });
    name = String(r.value || def).trim().replace(/[\\/:*?"<>|]/g, "_");
  } catch {
    return;
  }
  if (!name.toLowerCase().endsWith(".json")) name += ".json";
  const blob = new Blob([JSON.stringify(projectPayload(), null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  setStatus(`프로젝트 저장 완료: ${name}`, "#409eff");
}
function pickProject() {
  projectInput.value && (projectInput.value.value = "", projectInput.value.click());
}
async function onProjectPicked(ev: Event) {
  const file = (ev.target as HTMLInputElement).files?.[0];
  highlight.value = false;
  if (!file) return;
  try {
    const loaded = JSON.parse(await file.text());
    if (loaded.Filter_Tech) {
      tech.value = loaded.Filter_Tech;
      onTechChange();
    }
    let legacy = "";
    for (const [k, v] of Object.entries<any>(loaded.Common_Fab_Data_Raw || {})) {
      if (k in fab) fab[k] = v == null ? "" : String(v);
      else if (k.endsWith(".PST_Thick") && String(v).trim() !== "") legacy = String(v).trim(); // 구버전 프로젝트
    }
    const resos = Array.isArray(loaded.Resonator_List) ? loaded.Resonator_List : [];
    if (legacy) for (const r of resos) if (r && typeof r === "object" && !("PST_Thick" in r)) r.PST_Thick = { is_doe: false, single: legacy };
    list.value = resos;
    editingIndex.value = null;
    if (resos.length) {
      populateEntry(resos[0]);
      editingIndex.value = 0;
    }
    setStatus(`프로젝트 불러오기 완료: ${file.name}`, "#409eff");
  } catch (e: any) {
    ElMessageBox.alert(`파일을 불러오는 중 오류 발생: ${errText(e)}`, "불러오기 실패", { type: "error" });
  }
}

// ------------------------------------------------------------ 미리보기
async function drawPreview() {
  previewing.value = true;
  try {
    const raw: any = {};
    for (const k of Object.keys(fab)) raw[k] = fab[k];
    const res = await axios.post(
      API + "/preview",
      { filter_tech: tech.value, fab_raw: raw, entry: snapshotEntry(), pst_type: entry.PST_Type },
      { responseType: "blob" }
    );
    if (previewUrl.value) URL.revokeObjectURL(previewUrl.value);
    previewUrl.value = URL.createObjectURL(res.data);
    setStatus("미리보기 생성 완료.", "#409eff");
  } catch (e: any) {
    let msg = errText(e);
    try {
      if (e?.response?.data instanceof Blob) msg = JSON.parse(await e.response.data.text()).detail || msg;
    } catch {}
    ElMessageBox.alert(msg, "미리보기 실패", { type: "error" });
  } finally {
    previewing.value = false;
  }
}

// ------------------------------------------------------------ 생성
const jobDlg = reactive<any>({ visible: false, title: "", job: "", files: [], message: "", ok: true });
async function generateAll() {
  try {
    if (resoName(entry)) {
      saveCurrentToList(false); // PC 와 같이 입력 중인 공진기를 목록에 먼저 넣는다
      editingIndex.value = null;
    }
    if (!list.value.length) throw new Error("공진기 목록이 비어있습니다. 'Add/Update'로 추가하세요.");
  } catch (e: any) {
    ElMessageBox.alert(`파일을 생성하는 중 치명적 오류 발생: ${e.message}`, "생성 오류", { type: "error" });
    return;
  }
  generating.value = true;
  try {
    const res = await axios.post(API + "/generate", { ...projectPayload(), user: user() });
    const r = res.data;
    rememberJob(r.job);
    if (r.ok) setStatus("일괄 생성 성공", "#67c23a");
    else setStatus("일부 파일 생성 실패 (상세내용 참조)", "#d92b2b");
    Object.assign(jobDlg, {
      visible: true,
      title: r.ok ? "일괄 생성 성공" : "일괄 생성 실패",
      job: r.job,
      files: r.files,
      message: r.message,
      ok: r.ok,
    });
    refreshJobs();
  } catch (e: any) {
    ElMessageBox.alert(`파일을 생성하는 중 치명적 오류 발생: ${errText(e)}`, "생성 오류", { type: "error" });
  } finally {
    generating.value = false;
  }
}
function fileUrl(job: string, name: string, dl = false) {
  return `${API}/file/${job}/${encodeURIComponent(name)}${dl ? "?download=1" : ""}`;
}
const viewer = reactive({ visible: false, name: "", text: "" });
async function viewFile(job: string, name: string) {
  try {
    const res = await axios.get(fileUrl(job, name), { responseType: "text" });
    Object.assign(viewer, { visible: true, name, text: String(res.data) });
  } catch (e: any) {
    ElMessage.error(errText(e));
  }
}
function download(url: string) {
  const a = document.createElement("a");
  a.href = url;
  a.click();
}
function openJob(row: any) {
  Object.assign(jobDlg, { visible: true, title: `생성 파일 (${row.files.length}개)`, job: row.job, files: row.files, message: row.message || "", ok: row.ok !== false });
}

// ------------------------------------------------------------ 서버 전송
function canSend(row: any) {
  return row.kind === "generate" && row.files.length && !row.running && row.phase !== "done";
}
function canSendId(job: string) {
  const row = jobs.value.find((j) => j.job === job);
  return row ? canSend(row) : true;
}
async function openSendChoice() {
  // _select_files_to_send : 방금 생성한 파일이 있으면 고르게, 없으면 바로 파일 선택
  const last = jobs.value.find((j) => j.kind === "generate" && j.files.length);
  if (last && canSend(last)) {
    const c1 = `생성한 파일 전체 보내기 (${last.files.length}개)`;
    const c2 = "다른 .25dy 파일 직접 선택...";
    const r = await ask("서버 전송 파일 선택", `어떤 파일을 서버로 보낼까요?\n가장 최근 생성: ${shortTime(last.created)}`, [c1, c2]);
    if (!r) {
      setStatus("서버 전송 취소됨", "#e6a23c");
      return;
    }
    if (r === c1) {
      sendJob(last.job);
      return;
    }
  }
  sendInput.value && (sendInput.value.value = "", sendInput.value.click());
}
async function sendJob(job: string) {
  try {
    await axios.post(`${API}/send/${job}`, { user: user() });
    jobDlg.visible = false;
    setStatus("서버 전송 중... (자세한 진행 상황은 팝업 참고)");
    await refreshJobs();
    openProgress(job);
  } catch (e: any) {
    ElMessageBox.alert(errText(e), "서버 전송 오류", { type: "error" });
  }
}
async function onSendPicked(ev: Event) {
  const files = Array.from((ev.target as HTMLInputElement).files || []);
  if (!files.length) {
    setStatus("서버 전송 취소됨", "#e6a23c");
    return;
  }
  try {
    const fd = new FormData();
    for (const f of files) fd.append("files", f);
    fd.append("user", user());
    const r = (await axios.post(API + "/send_files", fd)).data;
    rememberJob(r.job);
    setStatus("서버 전송 중... (자세한 진행 상황은 팝업 참고)");
    await refreshJobs();
    openProgress(r.job);
  } catch (e: any) {
    ElMessageBox.alert(errText(e), "서버 전송 오류", { type: "error" });
  }
}
async function stopJob(job: string) {
  try {
    await ElMessageBox.confirm("결과 기다리기를 멈출까요?\nWIFEM 서버의 계산은 계속되지만 이 작업에서는 더 이상 결과를 받지 않습니다.", "멈추기", { type: "warning" });
    await axios.post(`${API}/stop/${job}`);
  } catch {}
}

const prog = reactive<any>({ visible: false, job: "", st: null });
const progClass = computed(() => {
  const st = prog.st;
  if (!st) return "";
  if (st.phase === "done") return st.ok ? "w25-ok" : "w25-err";
  if (st.phase === "error") return "w25-err";
  return "";
});
async function openProgress(job: string) {
  prog.job = job;
  prog.visible = true;
  try {
    prog.st = (await axios.get(`${API}/status/${job}`)).data;
  } catch (e: any) {
    prog.st = { text: errText(e), phase: "error" };
  }
}
function pct(st: any) {
  const max = Number(st?.maximum) || 0;
  const v = Number(st?.progress) || 0;
  if (st?.phase === "done") return 100;
  return max > 0 ? Math.max(0, Math.min(100, Math.round((v / max) * 100))) : 0;
}

// ------------------------------------------------------------ 작업 목록
const jobs = ref<any[]>([]);
function jobIds(): string[] {
  try {
    return JSON.parse(localStorage.getItem(JOBS_KEY) || "[]");
  } catch {
    return [];
  }
}
function rememberJob(job: string) {
  const ids = [job, ...jobIds().filter((j) => j !== job)].slice(0, 30);
  localStorage.setItem(JOBS_KEY, JSON.stringify(ids));
}
async function refreshJobs() {
  const ids = jobIds();
  const me = user();
  if (!ids.length && !me) {
    jobs.value = [];
    return;
  }
  try {
    // 이 브라우저가 기억한 작업 + 같은 계정으로 한 작업 (창을 닫거나 다른 PC 에서 접속해도 보임)
    const res = await axios.get(API + "/jobs", { params: { ids: ids.join(","), user: me } });
    jobs.value = res.data;
    const alive = new Set(res.data.map((j: any) => j.job));
    localStorage.setItem(JOBS_KEY, JSON.stringify(ids.filter((j) => alive.has(j))));
    if (prog.visible && prog.job) {
      const st = res.data.find((j: any) => j.job === prog.job);
      if (st) prog.st = st;
    }
    // 전송이 끝났으면 위쪽 상태 글자도 바꾼다 (PC 의 status_label 과 같게)
    if (status.text.startsWith("서버 전송 중")) {
      const last = res.data.find((j: any) => j.phase && j.phase !== "generated");
      if (last && !last.running) {
        const bad = last.phase === "error" || last.ok === false;
        setStatus(bad ? `${last.text} - 오류 내용은 팝업 참고` : "서버 결과 수신 완료", bad ? "#d92b2b" : "#67c23a");
      }
    }
  } catch {}
}
function shortTime(t: string) {
  return t ? t.slice(5, 16) : "";
}
function phaseText(row: any) {
  switch (row.phase) {
    case "generated":
      return row.ok === false ? "생성 일부 실패" : "생성 완료";
    case "uploading":
    case "waiting":
      return row.text || "전송 중";
    case "done":
      return row.text || "결과 수신 완료";
    case "stopped":
      return "기다리기 멈춤";
    case "error":
      return row.text || "오류";
    default:
      return row.phase || "";
  }
}
function phaseClass(row: any) {
  if (row.phase === "error" || (row.phase === "done" && row.ok === false) || (row.phase === "generated" && row.ok === false)) return "w25-err";
  if (row.phase === "done") return "w25-ok";
  return "";
}

let timer: any = null;
function tick() {
  if (jobs.value.some((j) => j.running) || (prog.visible && prog.st && prog.st.running)) refreshJobs();
}

// ------------------------------------------------------------ 자동 저장 (새로고침해도 입력이 남게)
let saveTimer: any = null;
watch(
  [tech, () => ({ ...fab }), () => JSON.stringify(entry), list, editingIndex],
  () => {
    if (!ready.value) return;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try {
        localStorage.setItem(
          DRAFT_KEY,
          JSON.stringify({ tech: tech.value, fab: { ...fab }, entry: snapshotEntry(), list: list.value, editingIndex: editingIndex.value })
        );
      } catch {}
    }, 500);
  },
  { deep: true }
);
function restoreDraft() {
  try {
    const d = JSON.parse(localStorage.getItem(DRAFT_KEY) || "null");
    if (!d) return false;
    tech.value = d.tech === "HS" ? "HS" : "TS";
    for (const [k, v] of Object.entries<any>(d.fab || {})) if (k in fab) fab[k] = v;
    resetEntry(pstTypes.value[0]);
    populateEntry(d.entry || {});
    entry.PST_Type = d.entry?.PST_Type || pstTypes.value[0];
    for (const f of rules.value.design_fields) if (d.entry?.[f.key]) entry[f.key].is_doe = !!d.entry[f.key].is_doe;
    list.value = Array.isArray(d.list) ? d.list : [];
    editingIndex.value = typeof d.editingIndex === "number" && d.editingIndex < list.value.length ? d.editingIndex : null;
    return true;
  } catch {
    return false;
  }
}

onMounted(async () => {
  try {
    const res = await axios.get(API + "/info");
    Object.assign(info, res.data);
    serverError.value = "";
  } catch (e: any) {
    serverError.value = errText(e);
    return;
  }
  initFab();
  resetEntry(pstTypes.value[0]);
  if (restoreDraft()) setStatus("이전에 입력하던 내용을 불러왔습니다.", "#909399");
  await refreshJobs();
  timer = setInterval(tick, 5000);
});
onBeforeUnmount(() => {
  clearInterval(timer);
  if (previewUrl.value) URL.revokeObjectURL(previewUrl.value);
});
</script>

<style scoped>
.w25-page {
  padding: 12px 16px;
  box-sizing: border-box;
}
.w25-head {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
}
.w25-title {
  font-size: 20px;
  font-weight: 700;
}
.w25-server-error {
  color: #d92b2b;
  font-weight: 600;
}
.w25-toolbar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 10px;
}
.w25-toolbar .el-button + .el-button {
  margin-left: 0;
}
.w25-status {
  margin-left: 10px;
  font-size: 13px;
}
.w25-body {
  display: flex;
  gap: 14px;
  align-items: flex-start;
}
.w25-left {
  flex: 6;
  min-width: 620px;
}
.w25-right {
  flex: 4;
  min-width: 380px;
}
.w25-card {
  background: #fff;
  border: 1px solid #e4e7ed;
  border-radius: 10px;
  padding: 10px 14px;
  margin-bottom: 10px;
}
.w25-card-title {
  display: flex;
  align-items: center;
  font-weight: 700;
  margin-bottom: 8px;
  gap: 6px;
}
.w25-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  column-gap: 18px;
  row-gap: 4px;
  margin-bottom: 6px;
}
.w25-cell {
  display: flex;
  align-items: center;
  gap: 6px;
  min-height: 30px;
}
.w25-lbl {
  width: 112px;
  flex: none;
  font-size: 13px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.w25-card-title .w25-lbl {
  width: auto;
  font-weight: 400;
}
.w25-empty-lbl {
  color: #d92b2b;
}
.w25-in {
  flex: 1;
}
.w25-in-half {
  flex: 1;
}
.w25-src {
  width: 70px;
  flex: none;
}
.w25-unit {
  width: 40px;
  flex: none;
  font-size: 12px;
  color: #606266;
}
.w25-empty-lbl + .w25-unit,
.w25-cell:has(.w25-empty) .w25-unit {
  color: #d92b2b;
}
.w25-doe {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 3px;
  font-size: 12px;
}
.w25-doe .el-input {
  width: 56px;
}
.w25-doe-chk {
  height: 18px;
  margin-left: 2px;
}
.w25-center {
  text-align: center;
  margin-top: 6px;
}
.w25-list-wrap {
  display: flex;
  gap: 10px;
}
.w25-list {
  flex: 1;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  height: 170px;
  overflow: auto;
  font-size: 13px;
}
.w25-list-row {
  padding: 3px 8px;
  cursor: pointer;
}
.w25-list-row:hover {
  background: #f5f7fa;
}
.w25-sel {
  background: #ecf5ff !important;
  color: #409eff;
  font-weight: 600;
}
.w25-list-btns {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.w25-preview {
  height: 520px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px dashed #dcdfe6;
  border-radius: 6px;
}
.w25-sub {
  color: #909399;
  font-size: 12px;
}
.w25-pre {
  white-space: pre-wrap;
  font-size: 13px;
  line-height: 1.6;
}
.w25-choice {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  margin-top: 10px;
}
.w25-ok {
  color: #2e8b2e;
}
.w25-err {
  color: #d92b2b;
}
.w25-prog-title {
  font-size: 16px;
  font-weight: 700;
  margin-bottom: 10px;
}
.w25-errbox {
  margin-top: 12px;
  border: 1px solid #f3c2c2;
  border-radius: 6px;
  padding: 8px 10px;
  max-height: 300px;
  overflow: auto;
}
.w25-errbox-title {
  font-weight: 700;
  margin-bottom: 6px;
}
.w25-note {
  white-space: pre-wrap;
  font-size: 13px;
  line-height: 1.5;
  max-height: 70vh;
  overflow: auto;
  margin: 0;
}
</style>

<style>
/* el-input 안쪽 색 (scoped 가 닿지 않아 전역으로 둔다) */
.w25-page .w25-empty .el-input__wrapper {
  background: #ffe4e1;
}
.w25-page .w25-ro .el-input__wrapper,
.w25-page .w25-src .el-input__wrapper {
  background: #f0f0f0;
}
.w25-page .w25-bad .el-input__wrapper {
  background: #ffb3b3;
}
</style>

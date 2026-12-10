<template>
  <!-- 전 차수 비교 (2026-12-10 사용자 요청): Wafer / PST / 메탈 조건 / Passivation -->
  <el-dialog
    :model-value="visible"
    @update:model-value="(v: boolean) => emit('update:visible', v)"
    :title="L('전 차수 비교', '前回比較')"
    width="1100px"
    top="5vh"
    append-to-body
    destroy-on-close
    @open="init"
  >
    <div v-loading="loading" class="rc">
      <template v-if="noCandidate">
        <el-empty :description="L('비교할 전 차수 의뢰서가 없습니다. (1차수)', '比較できる前回の依頼書がありません。(1次)')" />
      </template>

      <template v-else>
        <!-- P/N -->
        <div class="rc-pn">
          <div class="rc-pn__box rc-pn__box--prev">
            <div class="rc-pn__label">{{ L("전 차수", "前回") }}</div>
            <el-select v-model="prevPn" class="rc-pn__select" @change="runCompare" filterable>
              <el-option v-for="c in candidates" :key="c" :label="c + (c === recordedSource ? L('  (불러온 원본)', '  (読込元)') : '')" :value="c" />
            </el-select>
          </div>
          <div class="rc-pn__arrow">→</div>
          <div class="rc-pn__box rc-pn__box--cur">
            <div class="rc-pn__label">{{ L("이번 차수", "今回") }}</div>
            <div class="rc-pn__value">{{ curPnShown }}</div>
          </div>
        </div>
        <div class="rc-note">
          <template v-if="recordedSource && prevPn === recordedSource">
            {{ L("※ 작성할 때 불러온 원본 의뢰서와 비교합니다.", "※ 作成時に読み込んだ元の依頼書と比較します。") }}
          </template>
          <template v-else-if="!recordedSource">
            {{ L("※ 불러온 원본 기록이 없어 가장 최근 전 차수와 비교합니다. 다른 차수는 위 목록에서 고르세요.",
                 "※ 読込元の記録がないため、直近の前回と比較します。他の依頼書は上の一覧から選んでください。") }}
          </template>
        </div>

        <template v-if="sections.length">
          <!-- 결과 카드 4개 -->
          <div class="rc-cards">
            <div v-for="s in sections" :key="s.key" class="rc-card" :class="s.same ? 'rc-card--same' : 'rc-card--diff'">
              <div class="rc-card__title">{{ s.title }}</div>
              <div class="rc-card__result">{{ sectionResult(s) }}</div>
              <div v-if="!s.same" class="rc-card__count">
                {{ L(`${s.rows.filter((r) => !r.same).length}개 항목 다름`, `${s.rows.filter((r) => !r.same).length}項目 相違`) }}
              </div>
            </div>
          </div>

          <!-- 상세 표 -->
          <div class="rc-tools">
            <el-checkbox v-model="onlyDiff">{{ L("다른 항목만 보기", "相違項目のみ表示") }}</el-checkbox>
            <div>
              <el-button type="primary" @click="saveImage">{{ L("이미지로 저장", "画像で保存") }}</el-button>
              <el-button type="success" @click="copyResult">{{ L("복사하기", "コピー") }}</el-button>
            </div>
          </div>
          <el-table :data="tableRows" border size="small" :row-class-name="rowClass" max-height="420"
            :span-method="spanMethod">
            <el-table-column prop="section" :label="L('구분', '区分')" width="120" />
            <el-table-column prop="label" :label="L('항목', '項目')" width="200" />
            <el-table-column :label="L('전 차수', '前回') + ' ' + prevPn" prop="prev" />
            <el-table-column :label="L('이번 차수', '今回') + ' ' + curPnShown" prop="cur" />
            <el-table-column :label="L('결과', '結果')" width="90" align="center">
              <template #default="{ row }">
                <span :class="row.same ? 'rc-ok' : 'rc-ng'">{{ rowResult(row) }}</span>
              </template>
            </el-table-column>
          </el-table>
        </template>
      </template>
    </div>
  </el-dialog>
</template>

<script lang="ts" setup>
import { ref, computed } from "vue";
import { ElMessage } from "element-plus";
import { fetchFabRequest } from "../../../utils/Fab/fab-revision-utils";
import {
  L,
  compareForms,
  getCompareCandidates,
  saveCompareImage,
  copyCompareResult,
  orderedRows,
  sectionResult,
  rowResult,
  type CompareSection,
  type CompareRow,
} from "../../../utils/Fab/fab-revision-compare";

const props = defineProps<{
  visible: boolean;
  /** 이번 차수 P/N */
  productName: string;
  /** 작성 화면에서 저장 전 내용과 비교할 때 넘김. 없으면 서버에서 읽음 */
  currentForm?: any;
  /** 작성 중 불러온 원본 P/N (작성 화면). 없으면 저장된 loadedFrom 사용 */
  sourceProductName?: string;
}>();
const emit = defineEmits<{ (e: "update:visible", v: boolean): void }>();

const loading = ref(false);
const candidates = ref<string[]>([]);
const prevPn = ref("");
const recordedSource = ref("");
const noCandidate = ref(false);
const sections = ref<CompareSection[]>([]);
const onlyDiff = ref(false);
let curForm: any = null;

const curPnShown = computed(() => (props.productName ?? "").trim());

// 동일하지 않은 항목이 맨 위 (2026-12-10 사용자 요청)
const tableRows = computed<CompareRow[]>(() => {
  const all = orderedRows(sections.value);
  return onlyDiff.value ? all.filter((r) => !r.same) : all;
});

function rowClass({ row }: { row: CompareRow }) {
  return row.same ? "" : "rc-row-diff";
}

// 이어지는 같은 구분(같은 결과)은 첫 칸을 합쳐서 표시
const sameGroup = (a: CompareRow, b: CompareRow) => a.section === b.section && a.same === b.same;
function spanMethod({ row, rowIndex, columnIndex }: any) {
  if (columnIndex !== 0) return;
  const rows = tableRows.value;
  if (rowIndex > 0 && sameGroup(rows[rowIndex - 1], row)) return { rowspan: 0, colspan: 0 };
  let n = 1;
  while (rowIndex + n < rows.length && sameGroup(rows[rowIndex + n], row)) n++;
  return { rowspan: n, colspan: 1 };
}

async function init() {
  loading.value = true;
  sections.value = [];
  noCandidate.value = false;
  onlyDiff.value = false;
  try {
    const pn = curPnShown.value;
    curForm = props.currentForm ?? (await fetchFabRequest(pn));
    recordedSource.value = (props.sourceProductName || curForm?.loadedFrom || "").trim();
    candidates.value = await getCompareCandidates(pn, recordedSource.value);
    if (!candidates.value.length) {
      noCandidate.value = true;
      return;
    }
    prevPn.value =
      recordedSource.value && candidates.value.includes(recordedSource.value)
        ? recordedSource.value
        : candidates.value[candidates.value.length - 1];
    await runCompare();
  } catch (e) {
    console.error("전 차수 비교 실패:", e);
    ElMessage.error(L("전 차수 비교를 하지 못했습니다.", "前回比較ができませんでした。"));
  } finally {
    loading.value = false;
  }
}

async function runCompare() {
  if (!prevPn.value) return;
  loading.value = true;
  try {
    const prev = await fetchFabRequest(prevPn.value);
    sections.value = await compareForms(prev, curForm);
  } catch (e) {
    console.error("전 차수 의뢰서 조회 실패:", e);
    sections.value = [];
    ElMessage.error(L(`${prevPn.value} 의뢰서를 읽지 못했습니다.`, `${prevPn.value} の依頼書を読み込めませんでした。`));
  } finally {
    loading.value = false;
  }
}

function saveImage() {
  saveCompareImage(sections.value, prevPn.value, curPnShown.value);
}

// 복사하기 → 메일·엑셀·PPT 등에 붙여넣기 (2026-12-10 사용자 요청)
async function copyResult() {
  const how = await copyCompareResult(sections.value, prevPn.value, curPnShown.value);
  if (how === "image") {
    ElMessage.success(L("그림과 표를 복사했습니다. 원하는 곳에 붙여넣기(Ctrl+V) 하세요.", "画像と表をコピーしました。貼り付け(Ctrl+V)してください。"));
  } else if (how === "table") {
    ElMessage.success(L("비교 표를 복사했습니다. 원하는 곳에 붙여넣기(Ctrl+V) 하세요.", "比較表をコピーしました。貼り付け(Ctrl+V)してください。"));
  } else {
    ElMessage.error(L("복사하지 못했습니다. [이미지로 저장]을 이용해 주세요.", "コピーできませんでした。[画像で保存]をご利用ください。"));
  }
}
</script>

<style scoped>
.rc-pn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 24px;
}
.rc-pn__box {
  min-width: 300px;
  padding: 10px 18px;
  border-radius: 8px;
  text-align: center;
}
.rc-pn__box--prev {
  background: #f4f4f5;
  border: 1px solid #dcdfe6;
}
.rc-pn__box--cur {
  background: #ecf5ff;
  border: 1px solid #b3d8ff;
}
.rc-pn__label {
  font-size: 13px;
  color: #909399;
  margin-bottom: 4px;
}
.rc-pn__value {
  font-size: 22px;
  font-weight: 700;
  color: #1f4e9c;
  line-height: 32px;
}
.rc-pn__select {
  width: 280px;
}
.rc-pn__select :deep(.el-input__inner) {
  font-size: 20px;
  font-weight: 700;
  text-align: center;
}
.rc-pn__arrow {
  font-size: 28px;
  color: #909399;
}
.rc-note {
  margin: 8px 0 14px;
  text-align: center;
  font-size: 13px;
  color: #909399;
}
.rc-cards {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  margin-bottom: 14px;
}
.rc-card {
  border-radius: 10px;
  border: 3px solid;
  padding: 12px 8px;
  text-align: center;
}
.rc-card--same {
  background: #f0f9eb;
  border-color: #67c23a;
}
.rc-card--diff {
  background: #fef0f0;
  border-color: #f56c6c;
}
.rc-card__title {
  font-size: 17px;
  font-weight: 700;
  color: #303133;
}
.rc-card__result {
  margin-top: 8px;
  font-size: 22px;
  font-weight: 800;
}
.rc-card--same .rc-card__result {
  color: #3a8c1c;
}
.rc-card--diff .rc-card__result {
  color: #d03030;
}
.rc-card__count {
  margin-top: 4px;
  font-size: 13px;
  color: #d03030;
}
.rc-tools {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}
.rc-ok {
  color: #3a8c1c;
  font-weight: 700;
}
.rc-ng {
  color: #d03030;
  font-weight: 700;
}
:deep(.rc-row-diff) td {
  background: #fde2e2 !important;
  color: #b00000;
  font-weight: 600;
}
</style>

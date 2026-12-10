<template>
    <template v-if="isOnTime">
      <!-- 1단계: Product Name 먼저 입력 (이전 차수 확인이 끝나면 나머지 폼 활성화) -->
      <div class="pn-gate" :class="{ 'pn-gate--done': isFormUnlocked }">
        <span class="pn-gate__label">Product Name</span>
        <el-input
          v-model="fabApplication.productName"
          class="pn-gate__input"
          :placeholder="pnPlaceholder"
          clearable
          @keyup.enter="checkNow"
        />
        <span class="pn-gate__status">{{ gateMessage }}</span>
        <!-- 전 차수 비교 (2026-12-10): 전 차수 기록이 있을 때만. 제출 전 지금 입력한 내용으로 비교 -->
        <el-button
          v-if="isFormUnlocked && revisionGuard.candidates.length > 0"
          class="pn-gate__compare"
          type="success"
          @click="compareVisible = true"
        >
          {{ isJa ? "前回比較" : "전차수 비교" }}
        </el-button>
      </div>
      <RevisionCompareDialog
        v-model:visible="compareVisible"
        :product-name="fabApplication.productName"
        :current-form="fabApplication"
        :source-product-name="revisionGuard.loadedFrom"
      />

      <div class="form-gate" :class="{ 'form-gate--locked': !isFormUnlocked }" :inert="isFormUnlocked ? undefined : true">
        <ApplicationTemplate v-if="showForm"
          :fab-application="fabApplication"
          applicationType="create"
          :options="sawTypes"
          :sawType="sawType"
        />
      </div>
      <PreviousRevisionDialog
        :visible="revisionDialogVisible"
        :product-name="fabApplication.productName"
        :candidates="revisionGuard.candidates"
        :loading="isLoadingRevision"
        @load="loadPreviousRevision"
        @skip="skipPreviousRevision"
      />
    </template>
    <ApplicationUnavailableMessage v-else></ApplicationUnavailableMessage>
  </template>

  <script lang="ts" setup>
  import { reactive, onMounted, onBeforeUnmount, ref, watch, nextTick, computed, toRaw } from "vue";
  import { convertPep8ToCamelCase2 } from "../../../utils/key-converter";
  import ApplicationTemplate from "./ApplicationTemplate.vue";
  import PreviousRevisionDialog from "./PreviousRevisionDialog.vue";
  import RevisionCompareDialog from "./RevisionCompareDialog.vue";
  import { initBom } from "../../../utils/Fab/bom-utils";
  import {
    SawType,
    FabWafer,
    FabWaferRecommendation,
    PstType,
    HsType,
    PstLayer,
    TcType,
    IdtType,
    IdtMachine,
    Layer,
    band,
    Bom
  } from "./../../../interface/fab-application-rev2";
  import {
    initFabApplication,
    initFabApplication2,
    initFabApplication3,
    getBandList,
    canCreateFabRequest,
  } from "../../../utils/Fab/fab-application-utils";
  import {
    revisionGuard,
    resetRevisionGuard,
    parseRevision,
    fetchPreviousRevisionCandidates,
    fetchFabRequest,
    applyProcessSections,
    applyFullCopy,
    isDvProductName,
    takeProcessSnapshot,
    refillPhotoFromMemory,
  } from "../../../utils/Fab/fab-revision-utils";
  import { defineSawTypeByWaferType } from "../../../utils/Fab/fab_application-wafer-utils";
  // import {generateMachineOptionsForEtching} from "../../../utils/Fab/fab-application-deposition.utils"
  import { OptionInterface } from "../../../interface/option";
  import { getUserId, getUserName } from "../../../utils/account-utils";
  import { isJapaneseUser } from "../../../utils/i18n";
  import axios from "axios";
  import { ElMessage } from "element-plus";
import ApplicationUnavailableMessage from "./ApplicationUnavailableMessage.vue";
import { sendGetRequest, sendPostRequest } from "../../../utils/httpProtocol";

  const bom = initBom();
  const { fabApplication } = initFabApplication3(bom);
  const bandList = ref<band[]>([]);
  const sawTypes = reactive<SawType[]>([]);
  const sawType = reactive<SawType>({});
  const isOnTime = ref<boolean>(true)

  // 이전 차수 불러오기
  const showForm = ref(true);              // 폼을 다시 그리기 위해 잠시 내렸다 올림
  const revisionDialogVisible = ref(false);
  const isLoadingRevision = ref(false);
  const compareVisible = ref(false); // 전 차수 비교 창

  // P/N 우선 입력: 이전 차수 확인(없음 / 불러오기 / 불러오지 않음)이 끝나면 나머지 폼을 연다.
  // 한 번 열리면 다시 잠그지 않는다 (폼 안의 P/N 칸을 고치는 중에 잠기는 것을 방지).
  const isFormUnlocked = ref(false);
  const isCheckingRevision = ref(false);

  // P/N 입력 안내: WJC 사용자는 일본어 (utils/i18n.ts 의 isJapaneseUser)
  const isJa = isJapaneseUser();
  const pnPlaceholder = isJa ? "例) TSG00ARX004A" : "예) TSG00ARX004A";

  const gateMessage = computed(() => {
    const pn = (fabApplication.productName ?? "").trim();
    if (isFormUnlocked.value) {
      if (revisionGuard.loadedFrom)
        return isJa
          ? `✔ ${revisionGuard.loadedFrom} の工程条件を読み込みました。`
          : `✔ ${revisionGuard.loadedFrom}의 공정 조건을 불러왔습니다.`;
      if (revisionGuard.candidates.length)
        return isJa ? "✔ 前回の条件を読み込まずに作成します。" : "✔ 이전 차수 조건을 불러오지 않고 작성합니다.";
      return isJa ? "✔ 確認完了 (前回の記録なし)" : "✔ 확인 완료 (이전 차수 기록 없음)";
    }
    if (isCheckingRevision.value) return isJa ? "前回の記録を確認中..." : "이전 차수 기록 확인 중...";
    if (revisionDialogVisible.value)
      return isJa ? "前回の工程条件を読み込むか選択してください。" : "이전 차수 공정 조건을 불러올지 선택하세요.";
    if (pn && !parseRevision(pn))
      return isJa
        ? `P/N は12桁です (現在 ${pn.length}桁)。例) TSG00ARX004A`
        : `P/N 은 12자리입니다 (현재 ${pn.length}자리). 예) TSG00ARX004A`;
    return isJa
      ? "まず P/N(12桁)を入力してください。確認が終わると残りの項目が入力できるようになります。"
      : "P/N 12자리를 먼저 입력하세요. 확인이 끝나면 나머지 항목이 활성화됩니다.";
  });

  resetRevisionGuard();
  onBeforeUnmount(() => resetRevisionGuard());

  // 작성 중 보호: P/N 을 입력했고 저장 후 바뀐 내용이 있으면 F5/창 닫기 때 브라우저 확인 창을 띄운다.
  // (다른 탭에 가 있어도 이 화면이 열려 있으면 내용이 남아 있으므로 같이 보호됨. 탭을 닫으면 해제)
  const formJson = () => {
    try {
      return JSON.stringify(fabApplication);
    } catch {
      return null;
    }
  };
  let savedJson: string | null = null; // null = 아직 저장 안 함
  function hasUnsavedInput(): boolean {
    if (!(fabApplication.productName ?? "").trim()) return false;
    if (savedJson === null) return true;
    const cur = formJson();
    return cur !== null && cur !== savedJson;
  }
  function onBeforeUnload(e: BeforeUnloadEvent) {
    if (!hasUnsavedInput()) return;
    e.preventDefault();
    e.returnValue = ""; // 브라우저 기본 문구("변경사항이 저장되지 않을 수 있습니다")가 표시됨
  }
  function onSaved(e: Event) {
    // 다른 화면(의뢰서 보기 등)의 저장은 무시
    if ((e as CustomEvent).detail?.app !== toRaw(fabApplication)) return;
    savedJson = formJson() ?? "";
  }
  window.addEventListener("beforeunload", onBeforeUnload);
  window.addEventListener("fab-request:saved", onSaved);
  onBeforeUnmount(() => {
    window.removeEventListener("beforeunload", onBeforeUnload);
    window.removeEventListener("fab-request:saved", onSaved);
  });

  onMounted(async () => {
    fabApplication.requester.userName = getUserName();
    fabApplication.requester.id = getUserId();
    fabApplication.requesterId = getUserId();
    try {
      const response = await axios.get(
        "/fab_monitoring_rev2/get_saw_types_list"
      );
      const rawData = response.data;
      Object.assign(sawTypes , convertPep8ToCamelCase2(rawData))
    } catch (error) {
      console.error("Error fetching saw types:", error);
    }
    console.log('sawTypes', sawTypes);
    isOnTime.value = false
    isOnTime.value = await canCreateFabRequest()

  });

  // P/N 12자리 입력이 끝나면(0.5초 멈춤) 이전 차수 기록 확인
  let productNameTimer: ReturnType<typeof setTimeout> | undefined;
  watch(
    () => fabApplication.productName,
    (newName) => {
      clearTimeout(productNameTimer);
      productNameTimer = setTimeout(() => checkPreviousRevisions((newName ?? "").trim()), 500);
    }
  );

  // photo.vue 가 Photo 목록을 새로 만들면(배열 교체) 불러온 설비/Reticle 로 빈칸을 다시 채움
  watch(
    () => fabApplication.photo?.photoProcesses,
    () => refillPhotoFromMemory(fabApplication)
  );

  function checkNow() {
    clearTimeout(productNameTimer);
    checkPreviousRevisions((fabApplication.productName ?? "").trim());
  }

  function skipPreviousRevision() {
    revisionDialogVisible.value = false;
    isFormUnlocked.value = true;
  }

  async function checkPreviousRevisions(productName: string) {
    const cur = parseRevision(productName);
    if (!cur || productName === revisionGuard.productName) return;

    // 같은 기종·같은 차수에서 변형만 바꾼 경우(3A→3B): 후보가 같으므로 다시 묻지 않음
    const prev = parseRevision(revisionGuard.productName);
    if (prev && revisionGuard.loadedFrom && prev.base === cur.base && prev.order === cur.order) {
      revisionGuard.productName = productName;
      return;
    }

    isCheckingRevision.value = true;
    try {
      const candidates = await fetchPreviousRevisionCandidates(productName);
      if ((fabApplication.productName ?? "").trim() !== productName) return; // 그 사이 다시 바뀜
      revisionGuard.productName = productName;
      revisionGuard.candidates = candidates;
      revisionGuard.loadedFrom = "";
      revisionGuard.baseline = null;
      revisionGuard.photoMemory = null;
      revisionDialogVisible.value = candidates.length > 0;
      if (candidates.length === 0) isFormUnlocked.value = true; // 이전 기록 없음 → 바로 작성
    } catch (e) {
      console.error("이전 차수 조회 실패:", e);
      // 조회 실패로 작성을 막지는 않는다 (제출 시 한 번 더 확인함)
      ElMessage.warning(
        isJa
          ? "前回の記録を確認できませんでした。このまま作成できます。"
          : "이전 차수 기록을 확인하지 못했습니다. 그대로 작성할 수 있습니다."
      );
      isFormUnlocked.value = true;
    } finally {
      isCheckingRevision.value = false;
    }
  }

  async function loadPreviousRevision(sourceProductName: string) {
    isLoadingRevision.value = true;
    try {
      const source = await fetchFabRequest(sourceProductName);
      const sourceSawType = defineSawTypeByWaferType(source.wafer?.sawTypeId, sawTypes);
      if (!sourceSawType) {
        ElMessage.error(
          isJa
            ? `${sourceProductName} のウェーハ種類を確認できないため、読み込めませんでした。`
            : `${sourceProductName}의 웨이퍼 종류를 확인할 수 없어 불러오지 못했습니다.`
        );
        return;
      }

      // 폼이 떠 있는 상태로 값을 바꾸면 각 섹션의 watch 가 값을 초기화하므로
      // 폼을 내린 뒤 데이터를 채우고 다시 그린다 (LoadApplication2 와 같은 방식)
      showForm.value = false;
      await nextTick();

      if (isDvProductName(fabApplication.productName)) {
        // DV: T 기종 의뢰서를 통째로 불러오고 날짜 4개와 Quantity 만 비움
        applyFullCopy(fabApplication, source, sourceSawType);
      } else {
        applyProcessSections(fabApplication, source, sourceSawType);
      }
      Object.keys(sawType).forEach((k) => delete (sawType as any)[k]);
      Object.assign(sawType, sourceSawType);

      showForm.value = true;
      // 마운트 시 즉시 실행되는 watch 들이 정리한 뒤의 상태를 기준값으로 저장
      await nextTick();
      await new Promise((r) => setTimeout(r, 0));
      await nextTick();

      revisionGuard.baseline = takeProcessSnapshot(fabApplication);
      revisionGuard.loadedFrom = sourceProductName;
      revisionDialogVisible.value = false;
      isFormUnlocked.value = true;
      ElMessage.success(
        isJa ? `${sourceProductName} の工程条件を読み込みました。` : `${sourceProductName}의 공정 조건을 불러왔습니다.`
      );
    } catch (e) {
      console.error("이전 차수 불러오기 실패:", e);
      showForm.value = true;
      ElMessage.error(isJa ? "前回の工程条件を読み込めませんでした。" : "이전 차수 공정 조건을 불러오지 못했습니다.");
    } finally {
      isLoadingRevision.value = false;
    }
  }

  function checkxxx(){

  }
  </script>

  <style scoped>
  .pn-gate {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 12px;
    padding: 14px 18px;
    background: #fff8e6;
    border: 1px solid #f3d27a;
    border-left: 4px solid #e6a23c;
    border-radius: 6px;
  }
  .pn-gate--done {
    background: #f0f9eb;
    border-color: #c2e7b0;
    border-left-color: #67c23a;
  }
  .pn-gate__label {
    font-weight: 700;
    white-space: nowrap;
  }
  .pn-gate__input {
    width: 260px;
  }
  .pn-gate__status {
    color: #606266;
    font-size: 14px;
  }
  .pn-gate__compare {
    margin-left: auto;
  }
  .form-gate--locked {
    opacity: 0.45;
    pointer-events: none; /* inert 미지원 브라우저 대비 */
    user-select: none;
    filter: grayscale(0.3);
  }
  </style>

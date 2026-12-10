<template>
    <div class="deposition-container">
      <section class="section">
        <h3 class="section-title">IDT (1st Metal)</h3>
  
        <br />
        <el-row :gutter="20" class="align-center">
          <el-col :span="8">
            <el-form-item>
              <el-select v-model="props.fabApplication.idtProcessId" popper-class="right-lg-popper">
                <el-option
                  v-for="idtProcessOption in newidtProcessList"
                  :key="idtProcessOption.key"
                  :label="idtProcessOption.label"
                  :value="idtProcessOption.value"
                ></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      </section>
  
      <br />
      <section class="section">
        <!-- 2026-11-23: 예전에는 Special(idtId 7, 레이어 없음)을 고르면 이 영역 전체(선택칸 포함)가 숨겨져
             다른 종류로 되돌릴 수 없었음 → 선택칸은 항상 표시, 레이어가 없을 때만 안내 문구 -->
        <div>
          <el-descriptions title="Thickness(IDT 증착)" :column="4" :border="true">
            <template #extra>
              <div class="extra-container">
                <el-select
                  v-model="props.fabApplication.idtId"
                  placeholder="Select IDT"
                  class="custom-select"
                  clearable
                  popper-class="right-lg-popper"
                >
                  <el-option
                    v-for="condition in depositionOptions"
                    :key="condition.key"
                    :label="condition.label"
                    :value="condition.key"
                  ></el-option>
                </el-select>
  
                <el-select
                  v-if="props.sawType.sawTypeId !== 'TC'"
                  v-model="props.fabApplication.idtMachineName"
                  placeholder="IDT Deposition Machine"
                  popper-class="right-lg-popper"
                >
                  <el-option
                    v-for="machine in machineOptions"
                    :key="machine.key"
                    :label="machine.label"
                    :value="machine.label"
                  ></el-option>
                </el-select>
              </div>
            </template>
  
            <el-descriptions-item
              v-for="layer in layers"
              :key="layer.idx"
              :label="layer.material"
              :span="1"
              :size="'Large'"
              v-show="true"
            >
              <el-input v-model="layer.thickness"></el-input>
            </el-descriptions-item>
          </el-descriptions>
          <div v-if="props.fabApplication.idtId != null && layers.length === 0" class="no-layer-note">
            이 IDT 종류는 두께 입력 항목이 없습니다.
          </div>
          <div v-else-if="props.fabApplication.idtId == null" class="no-layer-note">
            IDT 종류를 선택하면 레이어별 두께 입력칸이 생깁니다. (칸 하나에 레이어 하나, 숫자만)
          </div>
          <el-descriptions v-if="props.fabApplication.idtProcessId === 'Etching'" title="IDT Etching" :column="3" :border="true" style="margin-top: 20px;">
            <template #extra>
              <div class="extra-container">
                <el-select
                  v-model="props.fabApplication.idtProcessMachineName"
                  placeholder="IDT Etching Machine"
                  popper-class="right-lg-popper"
                >
                  <el-option
                    v-for="machine in machineOptions3"
                    :key="machine.key"
                    :label="machine.label"
                    :value="machine.label"
                  ></el-option>
                </el-select>
                <el-input v-model="props.fabApplication.idtProcessRecipie"></el-input>
              </div>
            </template>
          </el-descriptions>
          <!-- IDT 정보 테이블 섹션 -->
          <div
            v-if="props.fabApplication.waferType === 'TC'"
            style="color: red; margin-top: 10px; text-align: right"
          >
            *3중막 (Cr/Cu/Cr) 일경우 Ag = 0를 입력하세요.
          </div>
          <div v-if="props.fabApplication.isDualIdt">
            <br />
  
            <el-descriptions title="Thickness(M1B IDT성막)" :column="4" :border="true">
              <template #extra>
                <div class="extra-container">
                  <el-select
                    v-model="props.fabApplication.idt2Id"
                    placeholder="Select IDT"
                    class="custom-select"
                    clearable
                    popper-class="right-lg-popper"
                  >
                    <el-option
                      v-for="condition in depositionOptions2"
                      :key="condition.key"
                      :label="condition.label"
                      :value="condition.key"
                    ></el-option>
                  </el-select>
  
                  <el-select
                  v-if="props.sawType.sawTypeId !== 'TC'"
                    v-model="props.fabApplication.idt2MachineName"
                    placeholder="IDT Deposition Machine"
                    popper-class="right-lg-popper"
                  >
                    <el-option
                      v-for="machine in machineOptions2"
                      :key="machine.key"
                      :label="machine.label"
                      :value="machine.label"
                    ></el-option>
                  </el-select>
                </div>
              </template>
              <el-descriptions-item
                v-for="layer in layers2"
                :key="layer.idx"
                :label="layer.material"
                :span="1"
              >
                <el-input v-model="layer.thickness"></el-input>
              </el-descriptions-item>
            </el-descriptions>
            <div
              v-if="props.fabApplication.waferType === 'TC'"
              style="color: red; margin-top: 10px; text-align: right"
            >
              *3중막 (Cr/Cu/Cr) 일경우 Ag = 0를 입력하세요.
            </div>
          </div>
        </div>
      </section>
    </div>
  </template>
  
  <script setup lang="ts">
  import type {
  SawType,
  Layer,
  FabRequestForm,
  IdtType,
} from "../../../interface/fab-application-rev2";
import {
  generateIdtOptions,
  generateIdtOptions2,
  getLayerNameFromIdtTypes,
  generateMachineOptions,
  getIdtTypeByIdtId,
  setMachineForEtching,
} from "../../../utils/Fab/fab-application-deposition.utils";
import { ref, watch, reactive, onMounted } from "vue";
import { OptionInterface } from "../../../interface/option";
import LongInputText2 from "../../Common/LongInputText2.vue";
  
  // props 정의
  const props = defineProps<{
    fabApplication: FabRequestForm;
    sawType: SawType;
  }>();
  
  // 상태 관리
  const depositionOptions = ref<OptionInterface[]>([]);
  const depositionOptions2 = ref<OptionInterface[]>([]);
  
  const layerNames = ref<string | undefined>("");
  const machineName = ref<string>("");
  const machineOptions = ref<OptionInterface[]>([]);
  const machineOptions2 = ref<OptionInterface[]>([]);
  const machineOptions3 = ref<OptionInterface[]>([]);

  const layers = reactive<Layer[]>([]);
  const layers2 = reactive<Layer[]>([]);
  const idtType = reactive<IdtType>({});
  const idtProcessIdList = ref<OptionInterface[]>([]);
  const newidtProcessList = ref<OptionInterface[]>([
    { key: 1, label: "Etching", value: "Etching" },
    { key: 2, label: "Lift-off", value: "Lift-off" },
  ]);
  
  // 처음 그릴 때(의뢰서 보기 / 이전 차수 불러오기): 저장된 값을 그대로 보여 줌. 여기서는 값을 바꾸지 않음
  onMounted(() => {
    if (Object.keys(props.sawType).length !== 0) {
      depositionOptions.value = generateIdtOptions(props.sawType.idtTypes);
      depositionOptions2.value = generateIdtOptions(props.sawType.idtTypes);
      Object.assign(layers, props.fabApplication.idtLayers);
      const idtIdStr = props.fabApplication.idtId != null ? String(props.fabApplication.idtId) : "";
      machineOptions.value = generateMachineOptions(props.sawType.idtTypes, idtIdStr);
      machineOptions2.value = generateMachineOptions(props.sawType.idtTypes, idtIdStr);
      if (props.fabApplication.idtId != null) {
        machineOptions3.value = setMachineForEtching(props.fabApplication.idtId, props.sawType.idtTypes);
      }
      if (machineOptions.value.length == 1) {
        props.fabApplication.idtMachineName = machineOptions.value[0].value;
      }
  
      if (props.fabApplication.idt2Id !== null) {
        Object.assign(layers2 , props.fabApplication.idt2Layers)
      }
    }
    lastAppliedIdtId = props.fabApplication.idtId; // 저장된 종류를 기준으로 시작
  });
  
  watch(
    () => props.fabApplication.isDualIdt,
    (newVal, oldVal) => {
      
      if (newVal) {
        // 깊은 복사하여 layers2 배열 업데이트
        layers2.splice(0, layers2.length, ...JSON.parse(JSON.stringify(layers)));
  
        // Vue의 반응성을 유지하려면 spread 연산자로 새로운 배열 할당
        props.fabApplication.idt2Layers = [...layers2];
        props.fabApplication.idt2Id = props.fabApplication.idtId;
        depositionOptions2.value.splice(
          0,
          depositionOptions.value.length,
          ...JSON.parse(JSON.stringify(depositionOptions.value))
        );
        machineOptions2.value.splice(
          0,
          machineOptions.value.length,
          ...JSON.parse(JSON.stringify(machineOptions.value))
        );
      } else {
        layers2.splice(0, layers2.length);
        props.fabApplication.idt2Layers = [];
        props.fabApplication.idt2Id = null;
      }
    }
  );
  
  // ─────────────────────────────────────────────────────────────
  // IDT 종류 → 레이어 두께 입력칸 / 증착 설비 / Etching 설비 (2026-11-23 정리)
  // 예전에는 "idtId 값이 바뀌었을 때" 만 입력칸을 만들어서, 웨이퍼 종류·공정을 바꾸며 값을 비웠다가
  // 같은 값(예: AlCu)으로 되돌리면 칸이 다시 만들어지지 않아 선택칸만 있고 입력칸이 비는 문제가 있었음
  // → 아래 함수가 종류에 맞춰 직접 만듦 (같은 레이어 구성이면 입력한 두께는 유지)
  // ─────────────────────────────────────────────────────────────

  /** 목록에 있으면 지금 값, 없으면 첫 번째 (없으면 "") */
  function keepOrFirst(current: string | undefined | null, options: OptionInterface[]): string {
    if (current && options.some((o) => o.value === current)) return current;
    return options[0]?.value ?? "";
  }

  // 마지막으로 입력칸을 맞춘 IDT 종류 (Dual-IDT 복사는 종류가 실제로 바뀔 때만 → M1B 에 따로 넣은 두께 보호)
  let lastAppliedIdtId: number | null | undefined = undefined;

  function applyIdtType(idtId: number | null | undefined) {
    const idtTypes = props.sawType?.idtTypes ?? [];
    const typeChanged = lastAppliedIdtId !== idtId;
    lastAppliedIdtId = idtId;
    if (idtId == null) {
      layers.splice(0, layers.length);
      props.fabApplication.idtLayers = layers;
      machineOptions.value = [];
      machineOptions3.value = [];
      props.fabApplication.idtMachineName = "";
      return;
    }

    const type = getIdtTypeByIdtId(idtTypes, idtId);
    if (type) Object.assign(idtType, type);
    layerNames.value = type?.name;

    // 레이어 구성이 다를 때만 새로 만듦 (같은 구성이면 입력한 두께 유지)
    const target = (type?.layers ?? []).map((l) => ({ ...l }));
    const sameMaterials =
      layers.length === target.length && layers.every((l, i) => l.material === target[i].material);
    if (!sameMaterials) layers.splice(0, layers.length, ...target);
    props.fabApplication.idtLayers = layers;

    // 증착 설비: 고른 설비가 새 목록에 있으면 유지, 없으면 첫 번째
    machineOptions.value = generateMachineOptions(idtTypes, String(idtId));
    props.fabApplication.idtMachineName = keepOrFirst(props.fabApplication.idtMachineName, machineOptions.value);

    // Etching 설비: 목록에 없는 값이면 비움
    machineOptions3.value = setMachineForEtching(idtId, idtTypes);
    if (
      props.fabApplication.idtProcessMachineName &&
      !machineOptions3.value.some((m) => m.value === props.fabApplication.idtProcessMachineName)
    ) {
      props.fabApplication.idtProcessMachineName = "";
    }

    if (typeChanged) syncDualIdt();
  }

  /** Dual-IDT: 1st IDT 구성을 M1B 쪽에 그대로 복사 (기존 동작 유지) */
  function syncDualIdt() {
    if (!props.fabApplication.isDualIdt) return;
    layers2.splice(0, layers2.length, ...JSON.parse(JSON.stringify(layers)));
    depositionOptions2.value.splice(0, depositionOptions2.value.length, ...JSON.parse(JSON.stringify(depositionOptions.value)));
    machineOptions2.value.splice(0, machineOptions2.value.length, ...JSON.parse(JSON.stringify(machineOptions.value)));
    props.fabApplication.idt2Layers = [...layers2];
    props.fabApplication.idt2Id = props.fabApplication.idtId;
  }

  /** 공정(Etching/Lift-off)에 맞는 IDT 종류 목록. 지금 종류가 가능하면 유지, 아니면 첫 번째 */
  function applyIdtProcess(processId: string | undefined) {
    depositionOptions.value = generateIdtOptions2(props.sawType?.idtTypes ?? [], processId as string);
    const current = props.fabApplication.idtId;
    const allowed = current != null && depositionOptions.value.some((o) => Number(o.value) === Number(current));
    const next = allowed ? current : depositionOptions.value.length ? parseInt(depositionOptions.value[0].value) : null;
    props.fabApplication.idtId = next;
    applyIdtType(next); // 값이 같아 아래 watch 가 안 돌아도 입력칸/설비를 맞춤
  }

  // 공정(Etching / Lift-off)을 바꾸면: 가능한 IDT 종류 목록 갱신 (고른 종류는 가능하면 유지)
  watch(
    () => props.fabApplication.idtProcessId,
    (newVal) => applyIdtProcess(newVal)
  );

  // 웨이퍼 종류를 바꾸면: 공정 목록을 정하고 Lift-off 로 시작, 그 웨이퍼의 첫 IDT 종류 + 입력칸 + 설비를 바로 채움
  // (웨이퍼마다 IDT 종류 목록이 다르므로 이전 선택은 비움)
  watch(
    () => props.fabApplication.waferType,
    (newVal) => {
      props.fabApplication.depositionCondi = undefined;
      idtProcessIdList.value = [];
      newidtProcessList.value =
        newVal === "TC"
          ? [{ key: 2, label: "Lift-off", value: "Lift-off" }]
          : [
              { key: 1, label: "Etching", value: "Etching" },
              { key: 2, label: "Lift-off", value: "Lift-off" },
            ];
      props.fabApplication.idtId = null;
      props.fabApplication.idtMachineName = "";
      layers.splice(0, layers.length);
      props.fabApplication.idtProcessId = "Lift-off";
      applyIdtProcess("Lift-off");
    }
  );

  // IDT 종류를 고르면: 레이어 입력칸 / 설비 목록
  watch(
    () => props.fabApplication.idtId,
    (newVal) => applyIdtType(newVal)
  );

  watch(
    () => props.fabApplication.idt2Id,
    (newVal, oldVal) => {
      if (newVal !== null && newVal !== undefined) {
        
        Object.assign(
          idtType,
          getIdtTypeByIdtId(props.sawType.idtTypes, props.fabApplication.idt2Id)
        );
  
        layerNames.value = getLayerNameFromIdtTypes(
          props.sawType.idtTypes,
          props.fabApplication.idt2Id,
          layers2
        );
  
        props.fabApplication.idt2Layers = [...layers2];
      }
    }
  );
  </script>
  
  <script lang="ts">
  export default {
    components: { LongInputText2 },
  };
  </script>
  
  <style scoped>
  /* 전체 컨테이너 스타일 */
  .align-center {
    display: flex;
    align-items: center; /* 요소들을 수직 중앙 정렬 */
  }
  .el-form-item {
    margin-bottom: 0; /* 마진 제거 */
  }
  .custom-select,
  .el-input {
    height: 40px; /* 동일한 높이 */
  }
  
  .deposition-container {
    padding: 20px;
    background-color: #f9f9f9;
    border: 1px solid #e0e0e0;
    border-radius: 8px;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  }
  
  .section-title {
    font-size: 1.2rem;
    font-weight: bold;
    color: #333;
    margin-bottom: 12px;
    border-left: 4px solid #4caf50;
    padding-left: 8px;
  }
  
  .section-title2 {
    font-size: 1rem;
    font-weight: bold;
    color: #333;
    margin-bottom: 12px;
    border-left: 4px solid #4c4eaf;
    padding-left: 8px;
  }
  
  /* 드롭다운 스타일 */
  .custom-select {
    width: 300px;
    margin-top: 8px;
  }
  
  /* 테이블 스타일 */
  .custom-table {
    border-radius: 8px;
    overflow: hidden;
    margin-top: 16px;
  }
  
  /* 입력 필드 스타일 */
  .custom-input {
    width: 100%;
  }
  
  .extra-container {
    display: flex;
    align-items: center;
    gap: 10px; /* 요소 간 간격 조정 */
  }

  .no-layer-note {
    margin-top: 8px;
    color: #909399;
    font-size: 14px;
  }
  
  .custom-select {
    min-width: 200px; /* 선택 박스 최소 크기 설정 */
  }

  :deep(.el-form-item__label) {
  font-size: 18px;
  }
  </style>
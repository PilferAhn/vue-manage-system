<template>
  <div v-if="isTCF">
    <!-- 온도 조건 선택 가능하도록 조건부 렌더링 적용 -->
    <div v-if="props.applicationType === 'load'">
      <el-input v-model="props.tegApplication.temperatures "></el-input>
      <br/>
      <br/>
    </div>
    <div v-else>
      <el-form-item label="온도 조건">
        <el-select
          v-model="selectedCount"
          placeholder="Select number of temperatures"
        >
          <el-option v-for="num in 6" :key="num" :label="num" :value="num" />
        </el-select>
      </el-form-item>

      <el-form-item>
        <!-- 동적으로 생성된 온도 입력 필드 -->
        <el-row :gutter="10">
          <el-col
            :span="calculateSpan(displayInputs.length)"
            v-for="(input, index) in displayInputs"
            :key="index"
          >
            <el-form-item :class="{ 'error-input': inputErrors[index] }">
              <el-input
                v-model="displayInputs[index]"
                placeholder="Enter temperature"
                @input="validateInput(index)"
              />
              <span v-if="inputErrors[index]" class="error-text"
                >Please enter a valid number</span
              >
            </el-form-item>
          </el-col>
        </el-row>
      </el-form-item>
    </div>
  </div>
  <div v-else>
    <el-form-item label="">
      <el-table
        :data="props.tegTypes"
        style="width: 100%"
        :border="true"
        :row-class-name="tegRowClassName"
      >
        <!-- Index Column -->
        <!-- <el-table-column prop="index" label="Index" width="100">
                <template #default="scope">
                  <span>{{ scope.row.index }}</span>
                </template>
              </el-table-column> -->

        <!-- Name Column -->
        <el-table-column prop="name" label="Name" width="150" :align="'center'">
          <template #default="scope">
            <span>{{ scope.row.name }}</span>
          </template>
        </el-table-column>

        <!-- TestTypeOptions Buttons -->
        <el-table-column label="측정" width="100" :align="'center'">
          <template #default="scope">
            <!-- Meas Button -->
            <el-button
              :type="scope.row.options.needMeas ? 'primary' : 'default'"
              @click="onMeasClick(scope.row)"
              size="small"
            >
              측정
            </el-button>
          </template>
        </el-table-column>
        <!-- <el-table-column label="개발자 확인" width="100" :align="'center'">
          <template #default="scope">
            
            <el-button
              :type="scope.row.options.needSkip ? 'primary' : 'default'"
              @click="toggleOption(scope.row, 'needSkip')"
              size="small"
            >
              Skip
            </el-button>
            
          </template>
        </el-table-column> -->
        <el-table-column label="Option Measurement" :align="'center'">
          <template #default="scope">
            <el-button
              :type="scope.row.options.needCPW ? 'primary' : 'default'"
              @click="toggleOption(scope.row, 'needCPW')"
              size="small"
            >
              CPW
            </el-button>

            <!-- Delay Button -->
            <el-button
              :type="scope.row.options.needDelay ? 'primary' : 'default'"
              @click="toggleOption(scope.row, 'needDelay')"
              size="small"
            >
              Delay
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-form-item>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onBeforeUnmount } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { MeasInfo } from "../../../utils/waferApplicationHelper";
// import { tegTypes } from "../Common/utility";
import type {
  TestTypeOptions as TestTypeOptionsInterface,
  TegApplication as TegApplicationInterface,
} from "../Common/ApplicationTypes";

const props = defineProps<{
  measInfo: MeasInfo[];
  tegTypes: any;
  tegApplication: TegApplicationInterface;
  applicationType : string;
}>();

const emit = defineEmits(["updateTemperature"]);

const toggleOption = (
  row: { options: TestTypeOptionsInterface },
  option: keyof TestTypeOptionsInterface
) => {
  row.options[option] = !row.options[option]; // 옵션 값을 반전시킴 (true <-> false)
};

// 재측정(TEG-2-RE) 행: 측정 버튼을 누르면 회차를 묻고, 이름을 TEG-2-RE{회차} 로 바꾼다. (2026-12-04)
// - 1회차도 TEG-2-RE1
// - 팝업은 취소할 수 없다. 닫으려고 하면 경고를 띄우고 다시 묻는다.
// - 이미 선택된 상태에서 다시 누르면 해제되고 이름이 TEG-2-RE 로 돌아간다.
// 행 정의(baseName, askRound)는 Common/utility.ts 의 tegTypes 참고
let isAlive = true;
onBeforeUnmount(() => {
  isAlive = false; // 화면을 떠난 뒤에는 팝업을 다시 띄우지 않는다
});

const askRound = async (baseName: string): Promise<string | null> => {
  while (isAlive) {
    try {
      const { value } = await ElMessageBox.prompt("몇 회차 이신가요?", baseName, {
        confirmButtonText: "확인",
        showCancelButton: false,
        closeOnClickModal: false,
        inputPattern: /^[1-9]\d?$/,
        inputErrorMessage: "회차를 1 ~ 99 사이의 숫자로 입력해 주세요",
        inputPlaceholder: "예: 2",
      });
      return String(parseInt(value, 10));
    } catch {
      // X 버튼 / ESC 로 닫은 경우
      if (!isAlive) return null;
      ElMessage.warning("회차를 선택해야 합니다. 다시 선택해 주세요.");
    }
  }
  return null;
};

// 재측정 행은 다른 항목과 구분되는 별도 표기라는 뜻으로 굵은 테두리를 두른다 (아래 .teg-re-row 스타일)
const tegRowClassName = ({ row }: { row: any }) =>
  row.askRound ? "teg-re-row" : "";

const onMeasClick = async (row: any) => {
  if (!row.askRound) {
    toggleOption(row, "needMeas");
    return;
  }

  if (row.options.needMeas) {
    row.options.needMeas = false;
    row.name = row.baseName;
    return;
  }

  const round = await askRound(row.baseName);
  if (round === null) return;
  row.name = row.baseName + round;
  row.options.needMeas = true;
};

const selectedCount = ref(1);
const temperatureInputs = ref(Array(1).fill("")); // 초기값 설정
const inputErrors = ref(Array(1).fill(false)); // 초기 오류 상태 설정

const isTCF = computed(() => {
  return props.measInfo.some((info) => info.measType === "TCF");
});

watch(
  selectedCount,
  (newValue) => {
    temperatureInputs.value = Array(newValue).fill("");
    inputErrors.value = Array(newValue).fill(false);
    console.log(props);
  },
  { immediate: true }
);

watch(
  temperatureInputs,
  (newValues) => {
    emit("updateTemperature", newValues);
  },
  { deep: true }
);

const displayInputs = computed(() => temperatureInputs.value);

function validateInput(index) {
  const regex = /^[+-]?(\d+(\.\d+)?|\.\d+)$/;
  inputErrors.value[index] = !regex.test(temperatureInputs.value[index]);
}

const calculateSpan = (length) => {
  return length <= 5 ? 24 / length : 4; // 5개 이하면 전체 폭에서 균등 분할, 5개 이상은 span을 4로 설정
};
</script>

<style scoped>
.el-form-item {
  margin-bottom: 10px; /* 폼 아이템 사이의 간격 */
}
.el-input {
  width: 100%; /* 입력 필드 전체 너비 사용 */
}
.error-input input {
  border-color: red; /* 에러 시 입력 필드 테두리 색상 */
}
.error-text {
  color: red; /* 에러 메시지 색상 */
  font-size: 0.85em; /* 에러 메시지 폰트 크기 */
  margin-top: 2px; /* 에러 메시지와 입력 필드 간의 간격 */
}

/* 재측정(TEG-2-RE) 행: 행 전체를 굵은 테두리로 감싼다 */
:deep(.el-table .teg-re-row > td.el-table__cell) {
  border-top: 2px solid #303133 !important;
  border-bottom: 2px solid #303133 !important;
}
:deep(.el-table .teg-re-row > td.el-table__cell:first-child) {
  border-left: 2px solid #303133 !important;
}
:deep(.el-table .teg-re-row > td.el-table__cell:last-child) {
  border-right: 2px solid #303133 !important;
}
</style>

<script lang="ts">
export default {};
</script>

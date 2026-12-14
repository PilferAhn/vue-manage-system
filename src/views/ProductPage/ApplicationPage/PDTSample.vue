<template>
  <div class="container">
    <el-table
      :data="samples"
      :row-class-name="tableRowClassName"
      style="width: 100%"
    >
      <el-table-column
        prop="sampleNumber"
        label="Sample Number"
        width="120"
      >
        <template #default="{ row, $index }">
          <el-input v-model="row.sampleNumber"></el-input>
        </template>
      </el-table-column>
      <el-table-column
        prop="defaultFreq"
        label="System (A)"
        width="100"
      >
        <template #default="{ row, $index }">
          <el-input
            v-model="row.defaultFreq"
            @input="updateSample($index, 'defaultFreq', row.defaultFreq)"
            :disabled="true"
          />
        </template>
      </el-table-column>
      <el-table-column
        prop="offset"
        label="ΔFreq (B)"
        width="90"
      >
        <template #default="{ row, $index }">
          <el-input
            v-model="row.offset"
            @input="updateSample($index, 'offset', row.offset)"
            :disabled="row.useDefaultFreq"
          />
        </template>
      </el-table-column>
      <el-table-column label="Input Freq (A + B)" width="140">
        <template #default="{ row, $index }">
          <span> {{ Number(row.defaultFreq) + Number(row.offset) }} </span>
        </template>
      </el-table-column>
      <el-table-column label="수정" width="60">
        <template #default="{ row, $index }">
          <el-switch
            v-model="row.useDefaultFreq"
            @input="updateSample($index, 'useDefaultFreq', row.useDefaultFreq)"
            class="input-field"
          ></el-switch>
        </template>
      </el-table-column>
      <el-table-column label="Port" width="100">
        <template #default="{ row, $index }">
          <el-input
            v-model="row.sOutput"
            @input="updateSample($index, 'sOutput', row.sOutput)"
            class="half-width-input"
          />
          <el-input
            v-model="row.sInput"
            @input="updateSample($index, 'sInput', row.sInput)"
            class="half-width-input"
          />
        </template>
      </el-table-column>
      <el-table-column label="SPL SnP 파일" width="110">
        <template #default="{ row, $index }">
          <el-button
            size="default"
            type="primary"
            @click="handleFileSelect(row)"
            :disabled="!isPortReady(row)"
            >파일 선택</el-button>
          <div v-if="!isPortReady(row)" class="port-hint">
            Port를 입력해주세요.
          </div>
        </template>
      </el-table-column>
      <!-- 파일명이 길어도 한 글자씩 세로로 쌓이지 않게 넓은 칸 + 작은 글씨로 표시 (2026-12-14) -->
      <el-table-column label="SnP 파일명" prop="sParaFileName" min-width="300">
        <template #default="{ row }">
          <span v-if="row.sParaFileName" class="file-name" :title="row.sParaFileName">
            {{ row.sParaFileName }}
          </span>
          <span v-else class="file-empty">-</span>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script lang="ts" setup>
import type { SampleInformation } from "./Application";
import { handleFileSelect, updateSampleStatus, isPortReady } from "./PDTSample";

const props = defineProps<{
  samples: SampleInformation[];
}>();

const emits = defineEmits(["update:samples"]);

// function isPortReady(row: SampleInformation) {
//   const sIn = (row.sInput ?? "").toString().trim();
//   const sOut = (row.sOutput ?? "").toString().trim();
//   return sIn.length > 0 && sOut.length > 0;
// }

function updateSample(index: number, key: keyof SampleInformation, value: any) {
  const updatedSamples = [...props.samples];
  updatedSamples[index][key] = value;

  if (key === "useDefaultFreq") {
    updatedSamples[index]["offset"] = "0";
  }

  emits("update:samples", updatedSamples);
}

function handleSampleStatus(
  sampleNumber: string,
  sampleUuid: string,
  status: string
) {
  updateSampleStatus(sampleNumber, sampleUuid, status);
}

const tableRowClassName = ({ row }: { row: SampleInformation }) => {
  if (row.status === "in progress") {
    return "row-in-progress";
  } else if (row.status === "finished") {
    return "row-finished";
  } else if (row.status === "waiting") {
    // Ensure the status name matches
    return "row-waiting";
  }
  return "";
};
</script>

<style scoped>
.container {
  width: 100%;
  max-width: 1200px;
  margin: 0 auto; /* Center the container */
  margin-bottom: 10px;
}

.file-name {
  font-size: 12px;
  line-height: 1.4;
  word-break: break-all;
  color: #303133;
}

.file-empty {
  color: #c0c4cc;
}

.port-hint {
  margin-top: 4px;
  font-size: 11px;
  line-height: 1.3;
  color: #999;
}

.el-table {
  margin-top: 20px;
}

.half-width-input {
  width: 40%;
}

.fifty-percent-width {
  width: 50%;
}

.sixty-percent-width {
  width: 60%;
}

.seventy-percent-width {
  width: 70%;
}

.eighty-percent-width {
  width: 80%;
}

.wide-column {
  width: 200px; /* Adjust the width as needed */
}

.row-in-progress {
  background-color: #f0f9ff; /* 측정 진행중 - 연한 파란색 */
}
.row-finished {
  background-color: #e0ffe0; /* 측정 완료 - 연한 녹색 */
}
.row-waiting {
  background-color: #fff9e0; /* 측정 대기 - 연한 노란색 */
}
</style>

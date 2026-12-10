<template>

      <CspSearch @updateSearchQuery="handleSearchQuery" />
      <CspListTable :customList="customList" />
</template>

<script lang="ts" setup>
import { ref, computed, onMounted, nextTick } from "vue";


// import { dv2Data } from "../../../utils/Dv2/demo-data";
import CspSearch from "./CspSearch.vue";
import CspListTable from "./CspListTable.vue";
import {

  getModelNameList,
  updateDv2TableDataRev,
} from "../../../utils/Dv2/dv2-list-utils";
import { handleGetFormList, dataValidation, handleSubmitForm } from '../../../utils/cspRequestFormUtill'
import { convertPep8ToCamelCase2 } from "../../../utils/key-converter";
import { getUserId, getUserName } from "../../../utils/account-utils";
import { getApplicationListByDict } from "../../../utils/Fab/fab-application-utils";
import { ApplicationData } from "../../../interface/cspRequestFormInterface";

const cspTableData = ref<ApplicationData[]>([]); 
const customList = ref<any[]>([]);
 

// 📌 기존 데이터 저장 (ref 사용)

// 📌 onMounted에서 데이터 로드 및 업데이트
const searchQuery = ref({
  searchType: "productName",
  searchQuery: "",
});

const username = localStorage.getItem('ms_username') || 'Guest';
const handleSearchQuery = async (query: any) => {
  searchQuery.value = query;

  const result = await handleGetFormList(query.searchQuery, username);

  // cspTableData.value = result;

  const rows = result.map((item, index) => {
    // const rawBox = item.box_id ?? '';
    // const [datePart, boxId] = rawBox.split('/');
    return {
      ...item,                         // 기존 데이터 유지
      tx_date: "-",  // 출하일자 (yyyyMMdd)
      // box_id: boxId ?? '-'              // 슬래시 뒤쪽
      _order: index, // 서버가 준 순서 = 처음 등록한 순서
    };
  });
  // 최신순 (2026-12-09 사용자 요청): 요구일(= 마지막 저장일, 저장할 때마다 그날로 바뀜) 늦은 것이 위.
  // 요구일이 같으면 나중에 등록한 의뢰서가 위.
  rows.sort((a, b) => {
    const da = a.default_requireDate || "";
    const db = b.default_requireDate || "";
    if (da !== db) return da < db ? 1 : -1;
    return b._order - a._order;
  });
  customList.value = rows;
};

const boxIdFormat = (str?: string) => {
  if (!str) return '-';

  const datePart = str.split('/')[0] ?? '';
  return datePart.slice(0, 8);
};



</script>

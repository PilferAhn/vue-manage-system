<template>
  <div>
    <el-tabs v-model="activeTabName" type="border-card">
      <el-tab-pane
        v-for="tab in tabs"
        :key="tab.name"
        :label="tab.label"
        :name="tab.name"
      >
        <div class="tab-content">
          <div class="search-box">
            <el-select
              v-model="query.siteType"
              placeholder="사이트"
              clearable
              class="mr10 site-select"
              @change="fetchList"
            >
              <el-option label="본사" value="HQ" />
              <el-option label="WHC" value="WHC" />
            </el-select>

            <el-input
              v-model="query.pn"
              placeholder="P/N 검색"
              class="search-input mr10"
              clearable
              @keyup.enter="fetchList"
            />

            <el-input
              v-model="query.requester"
              placeholder="의뢰자 검색"
              class="search-input mr10"
              clearable
              @keyup.enter="fetchList"
            />

            <el-button type="primary" @click="fetchList">검색</el-button>

            <el-switch
              v-model="showPurpose"
              active-text="측정 목적"
              class="purpose-switch"
            />
          </div>

          <el-table :data="pagedList" border>
            <el-table-column
              type="index"
              label="No"
              width="60"
              align="center"
              fixed="left"
            />

            <el-table-column
              label="의뢰번호"
              prop="applicationId"
              width="120"
              align="center"
              fixed="left"
            />

            <el-table-column
              label="구분"
              prop="siteType"
              width="90"
              align="center"
              fixed="left"
            >
              <template #default="{ row }">
                {{ row.siteType === "HQ" ? "본사" : "WHC" }}
              </template>
            </el-table-column>

            <el-table-column
              label="P/N"
              prop="pn"
              width="140"
              align="center"
              fixed="left"
            />

            <el-table-column
              label="의뢰자"
              prop="requester"
              width="120"
              align="center"
              fixed="left"
            />

            <el-table-column
              v-if="showPurpose"
              label="측정 목적"
              prop="purpose"
              min-width="220"
              show-overflow-tooltip
            />

            <el-table-column
              label="전체 Status"
              width="120"
              align="center"
            >
              <template #default="{ row }">
                <el-tag
                  :type="applicationStatusTagTypeMap[row.status]"
                  effect="light"
                >
                  {{ applicationStatusLabelMap[row.status] }}
                </el-tag>
              </template>
            </el-table-column>

            <el-table-column
              v-for="(header, index) in measurementHeaders"
              :key="header.key"
              :label="header.label"
              width="135"
              align="center"
            >
              <template #default="{ row }">
                <el-tag
                  :type="measurementCellTagType(row[`measurement${index + 1}`])"
                  effect="light"
                  class="measurement-tag"
                >
                  {{ measurementCellText(row[`measurement${index + 1}`]) }}
                </el-tag>
              </template>
            </el-table-column>

            <el-table-column label="생성일" width="140" align="center">
              <template #default="{ row }">
                {{ formatDate(row.createdDate) }}
              </template>
            </el-table-column>

            <el-table-column label="수정일" width="140" align="center">
              <template #default="{ row }">
                {{ formatDate(row.modifiedDate) }}
              </template>
            </el-table-column>

            <el-table-column label="Action" width="120" align="center" fixed="right">
              <template #default="{ row }">
                <div class="action-buttons">
                  <el-button type="success" @click="handleButtons(row)">
                    자세히
                  </el-button>
                </div>
              </template>
            </el-table-column>
          </el-table>

          <div class="pagination-box">
            <el-pagination
              background
              layout="sizes, prev, pager, next, total"
              :page-sizes="[10, 20, 50, 100]"
              :page-size="pageSize"
              :current-page="currentPage"
              :total="filteredList.length"
              @current-change="handlePageChange"
              @size-change="handleSizeChange"
            />
          </div>
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from "vue-router";
import { onMounted, reactive, ref, computed, watch } from "vue";
import { formatDate } from "../../../../utils/date-utils";
import { loadSession, saveSession, useSessionRef } from "../../../../utils/session-state";
import { getModuleApplicationNewList,
  type ModuleApplicationListRow,
  type ModuleApplicationStatus,
  type ModuleMeasurementCell, } from "../../../../utils/module_group/application-utils";

type MeasurementCell = ModuleMeasurementCell;
type SiteType = "HQ" | "WHC";

const router = useRouter();
const appList = ref<ModuleApplicationListRow[]>([]);

const tabs = [
  { label: "대기", name: "waiting" },
  { label: "진행중", name: "in_progress" },
  { label: "완료", name: "done" },
] as const;

const measurementHeaders = [
  { key: "measurement1", label: "1. Setup" },
  { key: "measurement2", label: "2. NA" },
  { key: "measurement3", label: "3. NF" },
  { key: "measurement4", label: "4. MWA" },
  { key: "measurement5", label: "5. CA" },
  { key: "measurement6", label: "6. TCF" },
  { key: "measurement7", label: "7. 비선형" },
  { key: "measurement8", label: "8. Probe SPL" },
  { key: "measurement9", label: "9. Probe D/E" },
  { key: "measurement10", label: "10. EVB 조립" },
];


// 보던 탭·검색 조건·페이지·측정 목적 표시는 sessionStorage 에 기억한다.
// '자세히'로 의뢰서를 보고 닫아 목록이 다시 만들어져도 그대로 돌아오게 하기 위함
// (F5 에도 유지, 브라우저 탭을 닫으면 초기화).
const SESSION_KEY = "module_application_list";
const currentPage = useSessionRef<number>(`${SESSION_KEY}:page`, 1);
// 한 페이지 건수: 아래 페이지 표시줄에서 10/20/50/100 중 고름, 기본 20
// (26.11.12 C,S Part 회의 요청: 10건 고정 → 더 많이 볼 수 있게)
const pageSize = useSessionRef<number>(`${SESSION_KEY}:pageSize`, 20);

const query = reactive(
  loadSession(`${SESSION_KEY}:query`, {
    pn: "",
    requester: "",
    siteType: "" as SiteType | "",
  })
);
watch(query, (v) => saveSession(`${SESSION_KEY}:query`, v), { deep: true });

const activeTabName = useSessionRef<ModuleApplicationStatus>(`${SESSION_KEY}:tab`, "waiting");

// 측정 목적 칸: 목록 공간을 아끼려고 기본은 숨기고, 토글로 켤 수 있게 함
const showPurpose = useSessionRef<boolean>(`${SESSION_KEY}:showPurpose`, false);

watch(
  () => [activeTabName.value, query.pn, query.requester, query.siteType],
  () => {
    currentPage.value = 1;
  }
);

const applicationStatusLabelMap: Record<ModuleApplicationStatus, string> = {
  waiting: "Waiting",
  in_progress: "In progress",
  done: "Completed",
};

const applicationStatusTagTypeMap: Record<
  ModuleApplicationStatus,
  "" | "success" | "warning" | "info" | "primary"
> = {
  waiting: "warning",
  in_progress: "success",
  done: "primary",
};

function measurementCellText(cell?: MeasurementCell) {
  if (!cell) return "None";
  if (cell.status === "none") return "None";
  return cell.displayValue || "None";
}

function measurementCellTagType(cell?: MeasurementCell) {
  if (!cell) return "info";

  if (cell.status === "none") return "info";
  if (cell.status === "waiting") return "warning";
  if (cell.status === "in_progress") return "success";
  return "primary";
}

const filteredList = computed(() => {
  const list = appList.value.filter((app) => app.status === activeTabName.value);

  // 대기 / 진행중 탭은 먼저 의뢰한 건(오래된 순)이 위로 오도록 오름차순 정렬
  if (activeTabName.value === "waiting" || activeTabName.value === "in_progress") {
    return [...list].sort((a, b) => {
      const aTime = a.createdDate ? new Date(a.createdDate).getTime() : 0;
      const bTime = b.createdDate ? new Date(b.createdDate).getTime() : 0;
      return aTime - bTime;
    });
  }

  return list;
});

const pagedList = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  const end = start + pageSize.value;
  return filteredList.value.slice(start, end);
});

const handlePageChange = (page: number) => {
  currentPage.value = page;
};

const handleSizeChange = (size: number) => {
  pageSize.value = size;
  currentPage.value = 1;
};

async function fetchList() {
  try {
    const result = await getModuleApplicationNewList({
      pn: query.pn,
      requester: query.requester,
      siteType: query.siteType,
      orderBy: "created_date",
      orderDir: "desc",
    });

    appList.value = result || [];
    // 기억해 둔 페이지가 지금 목록보다 뒤면 마지막 페이지로
    const lastPage = Math.max(1, Math.ceil(filteredList.value.length / pageSize.value));
    if (currentPage.value > lastPage) currentPage.value = lastPage;
  } catch (error) {
    console.error(error);
  }
}

const handleButtons = (app: ModuleApplicationListRow) => {
  router.push({
    name: "LoadModuleApplicationNew",
    params: { id: app.applicationId },
  });
};

onMounted(async () => {
  await fetchList();
});
</script>

<style scoped>
.tab-content {
  padding-top: 8px;
}

.search-box {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
}

.search-input {
  flex: 1;
}

.site-select {
  width: 120px;
}

.mr10 {
  margin-right: 10px;
}

.purpose-switch {
  margin-left: 16px;
  white-space: nowrap;
}

.action-buttons {
  display: flex;
  gap: 8px;
  justify-content: center;
}

.action-buttons .el-button {
  height: 28px;
  font-size: 13px;
  padding: 0 12px;
}

.pagination-box {
  display: flex;
  justify-content: center;
  margin-top: 12px;
}

.measurement-tag {
  width: 100%;
  justify-content: center;
}
</style>
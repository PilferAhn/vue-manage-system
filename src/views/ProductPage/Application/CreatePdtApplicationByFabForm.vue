<template>
  <div style="padding: 40px; color: #909399">PDT 의뢰서 작성 화면으로 이동 중...</div>
</template>

<script lang="ts" setup>
// FAB 투입계획서 [의뢰서 선택 → PDT 의뢰] 로 들어오는 화면.
// 예전에는 별도 Template.vue 를 썼는데, 그 화면은 내부 연결이 맞지 않아
// 수량을 골라도 SPL 표가 안 나오고 Band·Bandwidth 도 동작하지 않았음.
// (2026-12-14) 투입계획서 내용(기종·차수·작성자·의뢰자·목적·제품정보)을 채워서
// 정상 동작하는 PDT 의뢰서 작성 화면(PDTRequestForm)으로 넘김. 넘기는 방식은
// 기존 "다시 의뢰하기"와 같은 sessionStorage "pdt_reuse_form" 사용.
import { onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { ElMessage } from "element-plus";
import { getAppRev2ByProductName } from "../../../utils/Fab/fab-application-utils";
import { allocFabFormToPdtForm } from "../../../utils/Pdt/application-utils";
import * as PdtUtils from "../ApplicationPage/Application";

const route = useRoute();
const router = useRouter();

onMounted(async () => {
  const productName = route.params.productName as string;
  try {
    const pdtApp: any = PdtUtils.usePDTRequestForm2();
    const fabApp = await getAppRev2ByProductName(productName);
    allocFabFormToPdtForm(fabApp, pdtApp);
    sessionStorage.setItem(
      "pdt_reuse_form",
      JSON.stringify({
        modelName: pdtApp.modelName ?? productName ?? "",
        condition: pdtApp.condition ?? "",
        designer: pdtApp.designer ?? "",
        requester: pdtApp.requester ?? "",
        purpose: pdtApp.purpose ?? "",
        waferType: pdtApp.waferType ?? "",
        packageType: pdtApp.packageType ?? "",
        samples: [],
      })
    );
  } catch (error) {
    console.error("Error fetching FabRequestForm:", error);
    ElMessage.warning("투입계획서 내용을 불러오지 못했습니다. 빈 의뢰서로 엽니다.");
    sessionStorage.setItem(
      "pdt_reuse_form",
      JSON.stringify({ modelName: productName ?? "", samples: [] })
    );
  }
  router.replace({ name: "PDTApplication" });
});
</script>

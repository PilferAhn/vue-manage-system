import { createRouter, createWebHashHistory, RouteRecordRaw } from "vue-router";
import { usePermissStore } from "../store/permiss";
import { hasLoginSession, clearLoginState } from "../utils/login-session";
import { isIdleExpired } from "../utils/idle-logout";
import { setLastFromRoute } from "../utils/measurement-search";
import Home from "../views/home.vue";
import { fabRouteIndexList } from "./fab-router";
import { whcRouteIndexList } from "./whc-router";
import { modulesRouteIndexList } from "./modules-router";
import { tegRouteIndexList } from "./teg-router";
import { pdtRouteIndexList } from "./pdt-router";
// import { dv2RouteIndexList } from "./dv2-router"; // DV2 사용 중지 (2026-11-22)
import NProgress from "nprogress";
import "nprogress/nprogress.css";
import { idtProbeRouteIndexList } from "./idt-probe-router";

const routes: RouteRecordRaw[] = [
  {
    path: "/",
    redirect: "/dashboard",
  },
  {
    path: "/",
    name: "Home",
    component: Home,
    children: [
      {
        // 변경 이력 (사이드바 맨 아래 링크). 로그인한 모든 사용자 (2026-11-22)
        path: "/changelog",
        name: "ChangeLog",
        meta: {
          title: "변경 이력",
        },
        component: () => import("../views/ChangeLog.vue"),
      },
      {
        path: "/dashboard",
        name: "dashboard",
        meta: {
          title: "Home",
          permiss: "1",
        },
        component: () =>
          import(
            /* webpackChunkName: "dashboard" */ "../views/DashboardPage/Dashboard.vue"
          ),
      },
      {
        path: "/product/create-application",
        name: "PDTApplication",
        meta: {
          title: "의뢰서 작성",
          permiss: "2",
        },
        component: () =>
          import(
            /* webpackChunkName: "table" */ "../views/ProductPage/ApplicationPage/PDTRequestForm.vue"
          ),
      },
      {
        path: "/product/meas-info/:uuid",
        name: "MeasurementInfo",
        meta: {
          title: "의뢰서 자세히",
          permiss: "2",
          // 상단 탭은 하나만 쓰고, 다른 의뢰서를 열면 그 탭 내용이 바뀜 (제목은 의뢰번호/모델명으로 화면에서 지정)
          singleTab: true,
        },
        component: () =>
          import(
            /* webpackChunkName: "table" */ "../views/ProductPage/MeasurementPage/MeasurementInfo.vue"
          ),
      },
      {
        path: "/admin/whc/solder-application-statistic",
        name: "SolderApplicationStatistic",
        meta: {
          title: "의뢰서",
          permiss: "2",
        },
        component: () =>
          import(
            /* webpackChunkName: "table" */ "../views/AdminPage/WHC/Solder/TaskMeasurementChart.vue"
          ),
      },
      {
        path: "/admin/whc/solder-application-statistic2",
        name: "SolderApplicationStatistic2",
        meta: {
          title: "의뢰서",
          permiss: "2",
        },
        component: () =>
          import(
            /* webpackChunkName: "table" */ "../views/AdminPage/WHC/Solder/SolderStatistic.vue"
          ),
      },
      {
        path: "/admin/permission",
        name: "PermissionManage",
        meta: {
          title: "권한 관리",
          permiss: "1",
          perm: "admin.permission.manage",
        },
        component: () =>
          import(
            /* webpackChunkName: "admin" */ "../views/AdminPage/PermissionManage.vue"
          ),
      },
      {
        path: "/admin/pdt/application-list",
        name: "ApplicationList",
        meta: {
          title: "의뢰서",
          permiss: "5",
        },
        component: () =>
          import(
            /* webpackChunkName: "table" */ "../views/AdminPage/ApplicationList.vue"
          ),
      },
      {
        path: "/admin/pdt/machine-list",
        name: "MachineList",
        meta: {
          title: "의뢰서",
          permiss: "5",
        },
        component: () =>
          import(
            /* webpackChunkName: "table" */ "../views/AdminPage/Machine/MachineList.vue"
          ),
      },
      {
        path: "/admin/pdt/machine-detail/:uuid",
        name: "MachineComponent",
        meta: {
          title: "MachineComponent",
          permiss: "5",
        },
        component: () =>
          import(
            /* webpackChunkName: "table" */ "../views/AdminPage/Machine/MachineComponent.vue"
          ),
      },
      {
        path: "/admin/application-detail/:uuid",
        name: "ViewApplication",
        meta: {
          title: "의뢰서 자세히",
          permiss: "2",
        },
        component: () =>
          import(
            /* webpackChunkName: "table" */ "../views/AdminPage/ViewApplication.vue"
          ),
      },
      {
        path: "/admin/pdt-application/",
        name: "PDTRequestForm",
        meta: {
          title: "PDTRequestForm",
          permiss: "2",
        },
        component: () =>
          import(
            /* webpackChunkName: "table" */ "../views/ProductPage/ApplicationPage/PDTRequestForm.vue"
          ),
      },
      {
        path: "/product/reserved-application-list",
        name: "ReservedMeasurement",
        meta: {
          title: "측정 진행/대기 항목",
          permiss: "2",
        },
        component: () =>
          import(
            /* webpackChunkName: "table" */ "../views/ProductPage/MeasurementPage/ReservedMeasurement.vue"
          ),
      },
      {
        path: "/product/completed-application-list",
        name: "CompletedMeasurementList",
        meta: {
          title: "측정 완료 항목",
          permiss: "2",
        },
        component: () =>
          import(
            /* webpackChunkName: "table" */ "../views/ProductPage/MeasurementPage/CompletedMeasurementList.vue"
          ),
      },
      {
        path: "/product/application-detil/:uuid",
        name: "MeasurementDetail",
        meta: {
          title: "의뢰서 자세히",
          permiss: "2",
        },
        component: () =>
          import(
            /* webpackChunkName: "table" */ "../views/ProductPage/MeasurementPage/MeasurementDetail.vue"
          ),
      },
      {
        path: "/product/my-application-list",
        name: "MyApplications",
        meta: {
          title: "내 의뢰서 목록",
          permiss: "2",
        },
        component: () =>
          import(/* webpackChunkName: "table" */ "../views/MyApplications.vue"),
      },
      {
        path: "/product/my-application-detail/:uuid",
        name: "MyProductApplicationDetail",
        meta: {
          title: "내 의뢰서 보기",
          permiss: "2",
        },
        component: () =>
          import(
            /* webpackChunkName: "table" */ "../views/ProductPage/ApplicationPage/MyProductApplicationDetail.vue"
          ),
      },

      {
        path: "/teg/waiting-list",
        name: "TegMeasurementQue",
        meta: {
          title: "의뢰서 자세히",
          permiss: "2",
        },
        component: () =>
          import(
            /* webpackChunkName: "table" */ "../views/TegPage/MeasurementQueue/TegMeasurementQue.vue"
          ),
      },
      {
        path: "/teg/finished-list",
        name: "TegMeasurementFinishedQue",
        meta: {
          title: "TEG 측정 완료 항목",
          permiss: "2",
        },
        component: () =>
          import(
            /* webpackChunkName: "table" */ "../views/TegPage/MeasurementQueue/TegMeasurementFinishedQue.vue"
          ),
      },
      {
        path: "/product/application/:uuid",
        name: "LoadProductApp",
        meta: {
          title: "의뢰서 자세히",
          permiss: "2",
        },
        component: () =>
          import(
            /* webpackChunkName: "table" */ "../views/ProductPage/LoadProductApp.vue"
          ),
      },
      {
        path: "/admin/pdt/application",
        name: "PDTApplication2",
        meta: {
          title: "의뢰서 자세히",
          permiss: "5",
        },
        component: () =>
          import(
            /* webpackChunkName: "table" */ "../views/ProductPage/PDTApplication.vue"
          ),
      },
      {
        path: "/admin/pdt/statistic",
        name: "PdtStatistic",
        meta: {
          title: "측정 완료 항목",
          permiss: "2",
        },
        component: () =>
          import(
            /* webpackChunkName: "table" */ "../views/AdminPage/PDT/Statistic/PdtStatistic.vue"
          ),
      },
      {
        path: "/teg/create-teg-application",
        name: "TegApplication2",
        meta: {
          title: "TEG 의뢰서 작성",
          permiss: "2",
        },
        component: () =>
          import(
            /* webpackChunkName: "table" */ "../views/TegPage/Application/TegApplication.vue"
          ),
      },

      {
        path: "/teg/create-teg-application2",
        name: "TegApplication3",
        meta: {
          title: "신규 TEG 의뢰서 작성",
          permiss: "2",
        },
        component: () =>
          import(
            /* webpackChunkName: "table" */ "../views/TegPage/Application/CreateApplication.vue"
          ),
      },
      {
        path: "/admin/teg/create-teg-application",
        name: "TegApplication",
        meta: {
          title: "TEG 의뢰서 작성",
          permiss: "5",
        },
        component: () =>
          import(
            /* webpackChunkName: "table" */ "../views/TegPage/Application/TegApplication.vue"
          ),
      },
      {
        path: "/admin/teg/teg-application-list",
        name: "TegApplicationList",
        meta: {
          title: "TEG 의뢰서 목록",
          permiss: "5",
        },
        component: () =>
          import(
            /* webpackChunkName: "table" */ "../views/AdminPage/TEG/TegApplicationListPage.vue"
          ),
      },
      {
        path: "/admin/teg/teg-waiting-list",
        name: "TegWaitingList",
        meta: {
          title: "TEG 대기 현황",
          permiss: "5",
        },
        component: () =>
          import(
            /* webpackChunkName: "table" */ "../views/AdminPage/TEG/TegWaitingList.vue"
          ),
      },
      {
        path: "/teg/teg-queue",
        name: "TegMeasurementQueue",
        meta: {
          title: "의뢰서 자세히",
          permiss: "5",
        },
        component: () =>
          import(
            /* webpackChunkName: "table" */ "../views/TegPage/MeasurementQueue/TegMeasurementQue.vue"
          ),
      },
      {
        path: "/teg/teg-application-detail/:uuid",
        name: "LoadTegApplication",
        meta: {
          title: "의뢰서 자세히",
          permiss: "2",
        },
        component: () =>
          import(
            /* webpackChunkName: "table" */ "../views/TegPage/Application/LoadTegApplication2.vue"
          ),
      },
      {
        path: "/teg/clone-teg-application/:uuid",
        name: "CloneTegApplication",
        meta: {
          title: "의뢰서 자세히",
          permiss: "2",
        },
        component: () =>
          import(
            /* webpackChunkName: "table" */ "../views/TegPage/Application/CloneApplication2.vue"
          ),
      },
      {
        path: "/calculator/s-parameter",
        name: "TCF계산기",
        meta: {
          title: "TCF 계산기",
          permiss: "5",
        },
        component: () =>
          import(
            /* webpackChunkName: "table" */ "../views/Calculator/SParameter/SParameter.vue"
          ),
      },
      {
        path: "/calculator/s-parameter_ver2",
        name: "TcfCal",
        meta: {
          title: "TCF 계산기_Ver",
          permiss: "11",
        },
        component: () =>
          import(
            /* webpackChunkName: "table" */ "../views/Calculator/SParameter/TcfCal.vue"
          ),
      },
      {
        path: "/calculator/marking_maker",
        name: "MarkingMaker",
        meta: {
          title: "마킹설정",
          permiss: "11",
        },
        component: () =>
          import(
            /* webpackChunkName: "table" */ "../views/Calculator/Markings/MarkingMaker.vue"
          ),
      },
        {
        path: "/calculator/marking_finder",
        name: "MarkingFinder",
        meta: {
          title: "POD",
          permiss: "11",
        },
        component: () =>
          import(
            /* webpackChunkName: "table" */ "../views/Calculator/Markings/MarkingFinder.vue"
          ),
      },
      {
        path: "/tools/drc",
        name: "DrcCheck",
        meta: {
          title: "DRC(개발중)",
          permiss: "11",
        },
        component: () =>
          import(/* webpackChunkName: "table" */ "../views/Drc/DrcCheck.vue"),
      },
      {
        path: "/tools/wifem25dy",
        name: "Wifem25dy",
        meta: {
          title: "25dy 생성기",
          permiss: "11",
        },
        component: () =>
          import(/* webpackChunkName: "table" */ "../views/Wifem25dy/Wifem25dy.vue"),
      },
    
      {
        path: "/calculator/rf-limit",
        name: "RF Limit",
        meta: {
          title: "RF Limit",
          permiss: "11",
        },
        component: () =>
          import(
            /* webpackChunkName: "table" */ "../views/Calculator/RfLimit/test.vue"
          ),
      },
      {
        path: "/calculator/rf-limit2",
        name: "RF Limit2",
        meta: {
          title: "RF Limit2",
          permiss: "11",
        },
        component: () =>
          import(
            /* webpackChunkName: "table" */ "../views/Calculator/RfLimit/TestRfLimit.vue"
          ),
      },
      {
        path: "/cer/cer0",
        name: "CER0",
        meta: {
          title: "CER0",
          permiss: "11",
        },
        component: () =>
          import(/* webpackChunkName: "table" */ "../views/CER/CER.vue"),
      },
      {
        path: "/cer/cer0-list",
        name: "CER0-list",
        meta: {
          title: "CER0-list",
          permiss: "11",
        },
        component: () =>
          import(
            /* webpackChunkName: "table" */ "../views/CER/Cer0/cer0List.vue"
          ),
      },
      {
        path: "/cer/cer0-list1",
        name: "CER0-list1",
        meta: {
          title: "CER0-list1",
          permiss: "11",
        },
        component: () =>
          import(
            /* webpackChunkName: "table" */ "../views/CER/Cer0/cer0List1.vue"
          ),
      },
      {
        path: "/cer/cer0-list2",
        name: "CER0-list2",
        meta: {
          title: "CER0-list2",
          permiss: "11",
        },
        component: () =>
          import(
            /* webpackChunkName: "table" */ "../views/CER/Cer0/cer0List2.vue"
          ),
      },
      {
        path: "/cer/cer0-detail/:id",
        name: "loadCer0",
        meta: {
          title: "Cer0 Detail",
          permiss: "11",
        },
        component: () =>
          import(
            /* webpackChunkName: "table" */ "../views/CER/Cer0/loadCer0.vue"
          ),
      },
      {
        path: "/s-parameter/SnP",
        name: "SParameterList",
        meta: {
          title: "S parameter",
          permiss: "11",
        },
        component: () =>
          import(
            /* webpackChunkName: "table" */ "../views/SparameterPage/SParameterList.vue"
          ),
      },
      {
        path: "/rules/pdt",
        name: "Rules",
        meta: {
          title: "Rules",
          permiss: "2",
        },
        component: () =>
          import(/* webpackChunkName: "table" */ "../views/Rules/PdtRules.vue"),
      },
      {
        path: "/rules/pdt2",
        name: "Rules2",
        meta: {
          title: "Rules2",
          permiss: "2",
        },
        component: () =>
          import(
            /* webpackChunkName: "table" */ "../views/Rules/PdtRulesNew.vue"
          ),
      },
      {
        path: "/rules/pcb",
        name: "PCB",
        meta: {
          title: "PCB COST",
          permiss: "2",
        },
        component: () =>
          import(
            /* webpackChunkName: "table" */ "../views/Rules/PcbCost.vue"
          ),
      },
       {
        path: "/rules/k1standard",
        name: "K1 Standard",
        meta: {
          title: "K1 Standard",
          permiss: "2",
        },
        component: () =>
          import(
            /* webpackChunkName: "table" */ "../views/Rules/K1Standard.vue"
          ),
      },
      {
        path: "/rules/csp-assy-design",
        name: "CSP Ass'y Design",
        meta: {
          title: "CSP Ass'y Design",
          permiss: "2",
        },
        component: () =>
          import(
            /* webpackChunkName: "table" */ "../views/Rules/CspAssyDesign.vue"
          ),
      },
      {
        path: "/table",
        name: "basetable",
        meta: {
          title: "表格",
          permiss: "2",
        },
        component: () =>
          import(/* webpackChunkName: "table" */ "../views/table.vue"),
      },
      {
        path: "/statistic/chart",
        name: "basecharts",
        meta: {
          title: "통계",
          permiss: "11",
        },
        component: () =>
          import(
            /* webpackChunkName: "charts" */ "../views/AdminPage/Statistic/charts.vue"
          ),
      },
      {
        path: "/form",
        name: "baseform",
        meta: {
          title: "表单",
          permiss: "5",
        },
        component: () =>
          import(/* webpackChunkName: "form" */ "../views/form.vue"),
      },
      {
        path: "/tabs",
        name: "tabs",
        meta: {
          title: "tab标签",
          permiss: "3",
        },
        component: () =>
          import(/* webpackChunkName: "tabs" */ "../views/tabs.vue"),
      },
      {
        path: "/donate",
        name: "donate",
        meta: {
          title: "鼓励作者",
          permiss: "14",
        },
        component: () =>
          import(/* webpackChunkName: "donate" */ "../views/donate.vue"),
      },
      {
        path: "/permission",
        name: "permission",
        meta: {
          title: "权限管理",
          permiss: "13",
        },
        component: () =>
          import(
            /* webpackChunkName: "permission" */ "../views/permission.vue"
          ),
      },
      {
        path: "/upload",
        name: "upload",
        meta: {
          title: "上传插件",
          permiss: "6",
        },
        component: () =>
          import(/* webpackChunkName: "upload" */ "../views/upload.vue"),
      },
      {
        path: "/icon",
        name: "icon",
        meta: {
          title: "自定义图标",
          permiss: "10",
        },
        component: () =>
          import(/* webpackChunkName: "icon" */ "../views/icon.vue"),
      },
      {
        path: "/user",
        name: "user",
        meta: {
          title: "个人中心",
        },
        component: () =>
          import(/* webpackChunkName: "user" */ "../views/user.vue"),
      },
      {
        path: "/editor",
        name: "editor",
        meta: {
          title: "富文本编辑器",
          permiss: "8",
        },
        component: () =>
          import(/* webpackChunkName: "editor" */ "../views/editor.vue"),
      },
      {
        path: "/markdown",
        name: "markdown",
        meta: {
          title: "markdown编辑器",
          permiss: "9",
        },
        component: () =>
          import(/* webpackChunkName: "markdown" */ "../views/markdown.vue"),
      },
      {
        path: "/export",
        name: "export",
        meta: {
          title: "导出Excel",
          permiss: "2",
        },
        component: () =>
          import(/* webpackChunkName: "export" */ "../views/export.vue"),
      },
      {
        path: "/import",
        name: "import",
        meta: {
          title: "导入Excel",
          permiss: "2",
        },
        component: () =>
          import(/* webpackChunkName: "import" */ "../views/import.vue"),
      },
      {
        path: "/whc/create-application",
        name: "Solder Application",
        meta: {
          title: "Solder Application",
          permiss: "11",
        },
        component: () =>
          import(
            /* webpackChunkName: "table" */ "../views/Solder/Application/CreateSolderApplication.vue"
          ),
      },
      {
        path: "/whc/create-cspzolip/:productName",
        name: "CSPForm",
        meta: {
          title: "CSP 조립의뢰서작성",
          permiss: "2",
        },
        component: () =>
          import(
            /* webpackChunkName: "table" */ "../views/Csp/ApplicationPage/CSPRequestForm.vue"
          ),
      },
      {
        path: "/whc/create-cspzolip/view/:productName",
        name: "CSPFormView",
        meta: {
          title: "CSP 조립의뢰서VIEW",
          permiss: "2",
        },
        component: () =>
          import(
            /* webpackChunkName: "table" */ "../views/Csp/ApplicationPage/CspRequestTemplateView.vue"
          ),
      },
      {
        path: "/whc/cspzolip-list",
        name: "CSPList",
        meta: {
          title: "CSP FORM LIST",
          permiss: "2",
        },
        component: () =>
          import(
            /* webpackChunkName: "table" */ "../views/Csp/ApplicationPage/CSPFormList.vue"
          ),
      },
      // {
      //   path: "/whc/solder-stock-management/stock-list",
      //   name: "Soler Stock List",
      //   meta: {
      //     title: "Solder Stock List",
      //     permiss: "11",
      //   },
      //   component: () =>
      //     import(
      //       /* webpackChunkName: "table" */ "../views/Solder/Stock/ApplicationList/LoadApplicationList.vue"
      //     ),
      // },
      {
        path: "/whc/solder-stock-management/create-stock",
        name: "Add Solder Lot Stock",
        meta: {
          title: "Add Solder Lot Stock",
          permiss: "11",
        },
        component: () =>
          import(
            /* webpackChunkName: "table" */ "../views/Solder/Stock/StockItem/CreateSample.vue"
          ),
      },
      {
        path: "/whc/stock-management/create-stock",
        name: "Add Lot Stock",
        meta: {
          title: "Add Lot Stock",
          permiss: "11",
        },
        component: () =>
          import(
            /* webpackChunkName: "table" */ "../views/Solder/Stock/StockItem/CreateReel.vue"
          ),
      },
      {
        path: "/whc/stock-management/load-stock/:id",
        name: "LoadLotStock",
        meta: {
          title: "LoadLotStock",
          permiss: "11",
        },
        component: () =>
          import(
            /* webpackChunkName: "table" */ "../views/Solder/Stock/StockItem/LoadStockItem.vue"
          ),
      },
      {
        path: "/whc/stock-management/stock-list",
        name: "Stock List",
        meta: {
          title: "Reel List",
          permiss: "11",
        },
        component: () =>
          import(
            /* webpackChunkName: "table" */ "../views/Solder/Stock/StockItemList/ReelList.vue"
          ),
      },
      {
        path: "/whc/solder-stock-management/stock-list",
        name: "Solder Stock List",
        meta: {
          title: "Solder Stock List",
          permiss: "11",
        },
        component: () =>
          import(
            /* webpackChunkName: "table" */ "../views/Solder/Stock/StockItemList/SampleList.vue"
          ),
      },
      {
        path: "/whc/application-list",
        name: "SolderApplicationList",
        meta: {
          title: "Solder Measurement List",
          permiss: "11",
        },
        component: () =>
          import(
            /* webpackChunkName: "table" */ "../views/Solder/ApplicationList/SolderApplicationList.vue"
          ),
      },
      {
        path: "/whc/load-application/:applicationUuid",
        name: "loadSolderApplication",
        meta: {
          title: "Solder Application",
          permiss: "11",
        },
        component: () =>
          import(
            /* webpackChunkName: "table" */ "../views/Solder/Application/LoadSolderApplication.vue"
          ),
      },
      {
        path: "/whc/call-application/:applicationUuid",
        name: "CallSolderApplication",
        meta: {
          title: "Call Solder Application",
          permiss: "11",
        },
        component: () =>
          import(
            /* webpackChunkName: "table" */ "../views/Solder/Application/CallSolderApplication.vue"
          ),
      },
      {
        path: "/whc/clone-application/:applicationUuid",
        name: "CloneSolderApplication",
        meta: {
          title: "Clone Solder Application",
          permiss: "11",
        },
        component: () =>
          import(
            /* webpackChunkName: "table" */ "../views/Solder/Application/CloneSolderApplication.vue"
          ),
      },
      {
        path: "/force-redirect",
        name: "ForceRedirectBlank",
        component: {
          template: "<div></div>", // 아무것도 안 보이는 빈 컴포넌트
        },
      },
      {
        path: "/whc/redirect-clone",
        name: "RedirectWrapper",
        meta: {
          title: "중간단계",
          permiss: "11",
        },
        component: () =>
          import(
            /* webpackChunkName: "table" */ "../views/Solder/Application/RediectWrapper.vue"
          ),
      },
      {
        path: "/whc/create-application-by-fab-form/:modelName",
        name: "CreateApplicationByFabForm",
        meta: {
          title: "Create Application By Fab Form",
          permiss: "11",
        },
        component: () =>
          import(
            /* webpackChunkName: "table" */ "../views/Solder/Application/CreateApplicationByFabRequestForm.vue"
          ),
      },
      {
        path: "/whc/network-analyzer",
        name: "NetworkAnalyzer",
        meta: {
          title: "NetWork",
          permiss: "11",
        },
        component: () =>
          import(
            /* webpackChunkName: "table" */ "../views/Solder/Application/NetworkAnalyzer.vue"
          ),
      },
      {
        path: "/mdr/mdr-regular/create-application",
        name: "MdrRegular",
        meta: {
          title: "MdrRegular",
          permiss: "4",
        },
        component: () =>
          import(
            /* webpackChunkName: "table" */ "../views/Mdr/General/Application/CreateApplication.vue"
          ),
      },
      {
        path: "/mdr/mdr-regular/my-application-list",
        name: "MyMdrApplicationList",
        meta: {
          title: "MdrRegular",
          permiss: "4",
        },
        component: () =>
          import(
            /* webpackChunkName: "table" */ "../views/Mdr/General/ApplicationList/MyApplicationList.vue"
          ),
      },
      ...idtProbeRouteIndexList,
      ...fabRouteIndexList,
      ...whcRouteIndexList,
      // ...dv2RouteIndexList, // DV2 사용 중지 (2026-11-22)
      ...modulesRouteIndexList,
      ...tegRouteIndexList,
      ...pdtRouteIndexList,
    ],
  },
  {
    path: "/login",
    name: "Login",
    meta: {
      title: "登录",
    },
    component: () =>
      import(/* webpackChunkName: "login" */ "../views/login.vue"),
  },
  {
    path: "/create-account",
    name: "Register",
    meta: {
      title: "계정생성",
    },
    component: () =>
      import(
        /* webpackChunkName: "login" */ "../views/RegisterPage/Register.vue"
      ),
  },
  {
    path: "/403",
    name: "403",
    meta: {
      title: "没有权限",
    },
    component: () => import(/* webpackChunkName: "403" */ "../views/403.vue"),
  },
];

const router = createRouter({
  history: createWebHashHistory(),
  routes,
});

router.beforeEach(async (to, from, next) => {
  NProgress.start();
  const permiss = usePermissStore();
  // 브라우저를 껐다 켠 경우(세션 쿠키 없음): 로그아웃하고 로그인 화면으로. 이전 화면 탭 목록도 비움 (2026-11-22)
  if (localStorage.getItem("ms_username") && !hasLoginSession()) {
    clearLoginState();
  }
  // 2시간 동안 사용하지 않았으면 로그아웃 → 아래에서 로그인 화면으로 (2026-12-11, utils/idle-logout.ts)
  if (isIdleExpired(to.name)) {
    clearLoginState();
  }
  const role = localStorage.getItem("ms_username");
  if (to.path === "/create-account") {
    next();
  } else if (!role && to.path !== "/login") {
    next("/login");
  } else if (to.meta.permiss && !permiss.key.includes(to.meta.permiss)) {
    // 如果没有权限，则进入403
    next("/403");
  } else {
    if (role && to.path !== "/login") {
      // 권한관리(web_permission): 앱 최초 진입 시 1회 서버에서 갱신
      await permiss.loadWebPermissions();
      const needPerm = to.meta.perm as string | undefined;
      if (!permiss.canAccessScreen(to.name) || (needPerm && !permiss.hasPerm(needPerm))) {
        next("/403");
        return;
      }
    }
    next();
  }
});

router.afterEach((to, from) => {
  NProgress.done();
  // 측정 목록 검색어: 의뢰서 화면에서 돌아왔는지 판단용
  setLastFromRoute(from.name);
});

export default router;

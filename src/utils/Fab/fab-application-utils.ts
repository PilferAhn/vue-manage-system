import type {
  FabApplicationForm,
  LotStatus,
} from "../../interface/mes-interface";
import { ref, reactive } from "vue";
import axios from "axios";
import type { FabApplicationInterface } from "../../interface/fab";
import {
  convertKeysToCamelCase,
  convertKeysToPEP8,
  convertPep8ToCamelCase2,
} from "./../key-converter";
import {
  SawType,
  FabRequestForm,
  Layer,
  band,
  BomCode,
  FabMonitorRow,
} from "../../interface/fab-application-rev2";
import User from "../../views/user.vue";
import { ElMessage, ElNotification } from "element-plus";
import {
  sendGetRequest,
  sendGetRequest2,
  sendPostRequest,
} from "../httpProtocol";
import { formatDateTime } from "../date-utils";
import { OptionInterface } from "../../interface/option";
import { Option } from "element-plus/es/components/select-v2/src/select.types";
import { objectEach } from "highcharts";
// import type { TegApplication as TegApplicationInterface } from "../../Common/ApplicationTypes";

import type { TegApplication as TegApplicationInterface } from "../../views/TegPage/Common/ApplicationTypes";

import { Bom, FabRequest } from "../../interface/fab-application-rev2";
import { fa } from "element-plus/es/locale";
import { holidaysList , isHoliday } from "../date-utils";
import { MesProgressRow } from "../../interface/fab-application-rev2";
import { getUserId } from "../account-utils";
// export const serverUrl = "http://10.29.11.124:40000";
export const serverUrl = "";

export async function canCreateFabRequest() {
  const url = serverUrl + "/fab_monitoring_rev2/check_fab_reqeust_create_schedule"
  const form = new FormData()
  const userId = getUserId()
  form.append("user_id", userId)
  const data = await sendPostRequest(url , form)
  return data
}

export async function getBomCodeList() {
  const url = "/api/sapinfo";
  const bomCodeList = ref<BomCode[]>([]);
  bomCodeList.value = (await sendGetRequest(url, "1")) as BomCode[];
  return bomCodeList.value;
}

export async function getCostomerList() {
  const clientOptions = ref<OptionInterface[]>([]);
  const url = serverUrl + "/customer";
  const res = await sendGetRequest(url, "get_customer_list");

  const clients = convertPep8ToCamelCase2(res);

  for (let i = 0; i < clients.length; i++) {
    const temp = {
      key: i,
      value: clients[i].customerId,
      label: clients[i].label,
    };
    clientOptions.value.push(temp);
  }

  return clientOptions.value;
}

export function initFabApplication3(bom: Bom) {
  const fabApplication = reactive<FabRequestForm>({
    productName: "",
    requesterId: "",
    designerId: "",

    designerConfirm: false,
    weekNumber: undefined,
    isAoi: true,
    isDv2: false,
    quantity: 1,
    waferType: "",
    wantedFabStartDate: null,
    wantedFabFinishDate: null,
    hsTrimingTarget: null,
    destinationId: "",
    packageId: undefined,
    priorityId: "C",
    isFreeWafer: true,
    samplePurpose: "DVR",
    isNeededLtEtching: false,
    isNeedEngineerCall: false,
    group: "",
    purpose: "",
    isNeedSio2Seed: false,
    status: "",
    createdDate: undefined,
    isActive: true,
    hasBridge: false,
    note: "",
    code: "C",
    assyChipQuantity: 0,
    tcMachineName: null,
    waferId: undefined,
    waferAngle: undefined,
    waferThickness: undefined,
    idtMachineName: undefined,
    idtId: null,
    pstId: null,
    tcId: null,
    depositionCondi: undefined,
    requester: { userName: "" },
    designer: { userName: "" },
    idtType: undefined,
    isIdtOxi: false,
    isNeedExtraShot: false,
    isToneInverted: false,
    isSeedSio2: false,
    isDualIdt: false,
    isNewBom: false,
    isNewBom2: false,
    isMst: null,
    mstThickness: null,
    bomMainCode: "",
    bom: null,
    bom2: null,
    photo: {
      photoProcesses: [
        // {
        //   processName: "IDT",
        //   machineName: "",
        //   reticleName: "",
        //   isMutable: true,
        // },
        // {
        //   processName: "PAD",
        //   machineName: "Nikon",
        //   reticleName: "",
        //   isMutable: false,
        // },
        // {
        //   processName: "SiO",
        //   machineName: "Nikon",
        //   reticleName: "",
        //   isMutable: false,
        // },
      ],
    },

    chip: {
      hori: 0,
      verti: 0,
    },
    shot: {
      hori: 0,
      verti: 0,
    },

    chipX: 0,
    chipY: 0,
    shotX: 0,
    shotY: 0,

    hsType: null,
    idtLayers: [],
    pstLayers: [],
    passivationLayers: [],
    seedLayers: [],
    tcLayers: [],
  });
  // Return the reactive FabRequestForm object
  return { fabApplication };
}

export function initFabApplication2() {
  const fabApplication = reactive<FabRequestForm>({
    productName: "250214",
    requesterId: "",
    designerId: "",
    bandGroupId: "Low",
    designerConfirm: false,
    weekNumber: undefined,
    seedId: null,
    isAoi: true,
    isDv2: false,
    quantity: 10,
    waferType: "",
    code: "H",
    band: "B1",
    filterType: "Single",
    wantedFabStartDate: undefined,
    wantedFabFinishDate: undefined,
    hsTrimingTarget: null,
    destinationId: "WHC",
    packageId: "WLP",
    priorityId: "S",
    group: "",
    purpose: "의뢰서 테스트",
    isNeedSio2Seed: false,
    status: "",
    createdDate: undefined,
    isActive: true,
    tcId: null,
    note: "",
    waferId: undefined,
    waferAngle: undefined,
    waferThickness: undefined,

    idtMachineName: undefined,
    idtId: null,
    pstId: null,
    isIdtOxi: false,
    isNeedExtraShot: false,
    isToneInverted: false,
    isSeedSio2: false,
    depositionCondi: undefined,
    requester: { userName: "" },
    designer: { userName: "" },
    idtType: undefined,

    photo: {
      photoProcesses: [
        {
          processName: "IDT",
          machineName: "",
          reticleName: "",
          isMutable: true,
        },
        {
          processName: "PAD",
          machineName: "Nikon",
          reticleName: "",
          isMutable: false,
        },
        {
          processName: "SiO",
          machineName: "Nikon",
          reticleName: "",
          isMutable: false,
        },
      ],
    },
    bom: {
      finishedProductSize: null,

      bump: {
        size: "",
        quantity: 0,
      },
      epoxy: {
        modelName: null,
        size: undefined,
        code: undefined,
        purpose: undefined,
      },
      package: undefined,
    },
    // bom : null

    chip: {
      hori: 0,
      verti: 0,
    },
    shot: {
      hori: 0,
      verti: 0,
    },

    chipX: 1,
    chipY: 2,
    shotX: 3,
    shotY: 4,

    hsType: null,
    idtLayers: [],
    pstLayers: [],
    passivationLayers: [],
    seedLayers: [],
    tcLayers: [],
  });
  // Return the reactive FabRequestForm object
  return { fabApplication };
}

export async function receivefilterTypeList(): Promise<OptionInterface[]> {
  const fileterTypeList = ref<OptionInterface[]>([]);

  const data = await sendGetRequest2(
    serverUrl + "/fab_monitoring_rev2/get_fab_filter_types_list"
  );
  for (let i = 0; i < data.length; i++) {
    const temp = convertKeysToCamelCase(data[i]);
    fileterTypeList.value.push({
      key: temp.order_index,
      label: temp.filterType,
      value: temp.filterType,
    });
  }

  return fileterTypeList.value;
}

export async function receivePriorityList(): Promise<OptionInterface[]> {
  const priorityList = ref<OptionInterface[]>([]);

  try {
    const data = await sendGetRequest2(
      serverUrl + "/fab_monitoring_rev2/get_fab_priorities_list"
    );

    for (let i = 0; i < data.length; i++) {
      const temp = convertKeysToCamelCase(data[i]);
      priorityList.value.push({
        key: i,
        label: temp.priorityId,
        value: temp.priorityId,
      });
    }
  } catch (error) {
    console.error("목록 가져오기 실패:", error);
  }

  return priorityList.value;
}

export async function receiveDestinationList(): Promise<OptionInterface[]> {
  const destinationList = ref<OptionInterface[]>([]);
  const data = await sendGetRequest2(
    serverUrl + "/fab_monitoring_rev2/get_fab_destinations_list"
  );

  for (let i = 0; i < data.length; i++) {
    if (data[i].destination_id === "WTC") continue;
    const temp = convertKeysToCamelCase(data[i]);
    destinationList.value.push({
      key: i,
      label: temp.description,
      value: temp.destinationId,
    });
  }
  return destinationList.value;
}

export async function getBandList(): Promise<band[]> {
  const bandList = ref<band[]>([]);

  const data = await sendGetRequest2(
    serverUrl + "/band/get_band_combinations_list"
  );

  for (let i = 0; i < data.length; i++) {
    bandList.value.push(convertKeysToCamelCase(data[i]) as band);
  }

  return bandList.value;
}
export function allocFabFormToTegForm(
  fabApp: FabRequestForm,
  tegApp: TegApplicationInterface
) {
  const excludeList = ["note"];

  for (const key in fabApp) {
    if (
      fabApp.hasOwnProperty(key) && // fabApp에 해당 키가 존재하는지 확인
      tegApp.hasOwnProperty(key) && // tegApp에 해당 키가 존재하는지 확인
      typeof (fabApp as any)[key] === typeof (tegApp as any)[key] && // 타입 비교
      !excludeList.includes(key)
    ) {
      tegApp[key] = fabApp[key];
      // (tegApp as any)[key] = (fabApp as any)[key]; // 값을 복사
    }
  }

  tegApp.requesterId = fabApp.requester.id;
  tegApp.designerId = fabApp.designer.id;
  tegApp.designer = fabApp.designer.userName;
  tegApp.waferQuantity = 1;
  tegApp.purpose = fabApp.note;

  if (fabApp.isAoi) {
    tegApp.isAOI = "O";
  } else {
    tegApp.isAOI = "X";
  }

  const shotSize = Math.ceil(
    fabApp.shotX > fabApp.shotY ? fabApp.shotX : fabApp.shotY
  );
  if (5 < shotSize && shotSize <= 7) {
    tegApp.waferSize = "4 Inch (7mm)";
  } else if (7 > shotSize) {
    tegApp.waferSize = "4 Inch (10mm)";
  }

  
  if (fabApp.activeLots.length > 1) {
    const latestLot = fabApp.activeLots.reduce((latest, lot) => {
      return new Date(lot.mesCreationDate) > new Date(latest.mesCreationDate)
        ? lot
        : latest;
    }, fabApp.activeLots[0]);
    
    tegApp.lotID = latestLot.lotId.slice(0, -1) + "0";
  }

  tegApp.waferType = fabApp.wafer.sawTypeId;
  tegApp.packageType = fabApp.packageId;
  tegApp.shotSize = fabApp.shotX + "*" + fabApp.shotY;
  tegApp.chipSize = fabApp.chipX + "*" + fabApp.chipY;
}

export async function getAppRev2ByProductName(
  productName: string
): Promise<FabRequestForm> {
  const form = new FormData();
  const url = serverUrl + "/fab_monitoring_rev2/get_fab_request";
  form.append("product_name", productName);

  try {
    let para = {
      users: true,
      wafer: true,
      idt_type: true,
      hs_type: true,
      lot_status : true,
      idt_layers: true,
      is_active: true,
      order_by: "created_date",      
      product_names: [productName],
    };

    const data: FabRequestForm[] = await getApplicationListByDict(para);
    const app = convertKeysToCamelCase(data[0]) as FabRequestForm; // 데이터 변환 후 반환

    return app;
  } catch (error) {
    console.error("Error in getAppRev2ByProductName:", error);
    throw error; // 에러를 호출자에게 전달
  }
}

export async function sendAppRemoveRequest(app: FabRequestForm) {
  const form = new FormData();
  form.append("product_name", app.productName);
  const url = serverUrl + "/fab_monitoring_rev2/delete_fab_request";

  try {
    const data = await sendPostRequest(url, form); // HTTP 요청
    console.log("삭제 성공:", data); // 서버 응답 확인
    return true; // 성공 시 true 반환
  } catch (error) {
    console.error("Error in sendAppRemoveRequest:", error);
    return false; // 실패 시 false 반환
  }
}

export async function getApplicationListByDict(
  options: object
): Promise<FabRequestForm[]> {
  // const applications = reactive<FabRequestForm[]>([]);
  const applications = ref<FabRequestForm[]>([]);

  const formData = new FormData();
  // 객체의 key-value를 FormData에 추가
  Object.entries(options).forEach(([key, value]) => {
    formData.append(key, String(value)); // 모든 값을 문자열로 변환하여 추가
  });

  const data = (await sendPostRequest(
    serverUrl + "/fab_monitoring_rev2/get_fab_requests_list",
    formData
  )) as object[];

  for (let i = 0; i < data.length; i++) {
    applications.value.push(convertPep8ToCamelCase2(data[i]));
  }

  return applications.value;
}

export async function getApplicationListByDictRev2(
  options: object
): Promise<FabRequest[]> {
  // const applications = reactive<FabRequestForm[]>([]);
  const applications = ref<FabRequest[]>([]);

  const formData = new FormData();
  // 객체의 key-value를 FormData에 추가
  Object.entries(options).forEach(([key, value]) => {
    formData.append(key, String(value)); // 모든 값을 문자열로 변환하여 추가
  });

  const data = (await sendPostRequest(
    serverUrl + "/fab_monitoring_rev2/get_fab_requests_list",
    formData
  )) as object[];

  for (let i = 0; i < data.length; i++) {
    applications.value.push(convertPep8ToCamelCase2(data[i]));
  }
  
  return applications.value;
}

export async function getFabMonitorRowsByWantedDate(params: {
  wantedStart: string;          // "YYYY-MM-DDTHH:mm:ss"
  wantedEnd?: string | null;    // optional
  observerId?: string | null;
}): Promise<FabMonitorRow[]> {
  const formData = new FormData();
  formData.append("wanted_start", params.wantedStart);
  if (params.wantedEnd) formData.append("wanted_end", params.wantedEnd);
  if (params.observerId) formData.append("observer_id", params.observerId);
  const data = (await sendPostRequest(
    serverUrl + "/fab_monitoring_rev2/get_monitor_rows_by_wanted_date",
    formData
  )) as object[];
  return data.map((x) => convertPep8ToCamelCase2(x)) as FabMonitorRow[];
}

/** lot 별 FAB 진행률 (Sample Monitor 진행률 열). key = lot_id */
export type LotProgress = {
  lotId: string;
  progress: number | null;      // 0~100
  currentSeqNo: number | null;
  totalSeqNo: number | null;
  isRework: boolean;
};

export async function getLotProgressByProductNames(
  productNames: string[]
): Promise<Record<string, LotProgress>> {
  const formData = new FormData();
  formData.append("product_names", JSON.stringify(productNames));
  const data = (await sendPostRequest(
    serverUrl + "/fab_monitoring_rev2/get_lot_progress_by_product_names",
    formData
  )) as object[];
  const map: Record<string, LotProgress> = {};
  for (const x of data ?? []) {
    const r = convertPep8ToCamelCase2(x) as LotProgress;
    if (r?.lotId) map[r.lotId] = r;
  }
  return map;
}

export async function getTransitLotsByMaterial(params: {
  materialId: string;                
  packageType: "CSP" | "WLP" | "MODULE" | "ETC";        
  firstHistory?: boolean;            
  prevHistory?: boolean;           
}): Promise<any[]> {
  const formData = new FormData();
  formData.append("material_id", params.materialId);
  formData.append("package_type", params.packageType);

  formData.append("first_history", String(params.firstHistory ?? false));
  formData.append("prev_history", String(params.prevHistory ?? false));

  const data = (await sendPostRequest(
    serverUrl + "/fab_monitoring_rev2/get_transit_lots_by_material",
    formData
  )) as object[];
  console.log('data', data)
  return (data ?? []).map((x) => convertPep8ToCamelCase2(x));
}

export async function getWafersByMaterial(params: {
  materialId: string;
  creation_dttm: string;
  operation_id: string;
  packageType: "CSP" | "WLP" | "MODULE" | "ETC";
}) {
  // const { materialId, creation_dttm, operation_id, packageType } = params;
  const form = new FormData()
  form.append("material_id", params.materialId);
  form.append("creation_dttm", params.creation_dttm);
  form.append("operation_id", params.operation_id);
  form.append("package_type", params.packageType);
    const data = await sendPostRequest(
    serverUrl + "/fab_monitoring_rev2/get_wafers_by_material",
    form
  );

  return  (data ?? []).map((x: any) => convertPep8ToCamelCase2(x));
}

export async function getApplicationList(
  UserOption: boolean,
  waferOption: boolean,
  idtType: boolean,
  userId: string,
  CreatedDateStart: string,
  CreateDateEnd: string,
  hsType: boolean,
  idtLayers: boolean,
  observer_id: undefined | string
): Promise<FabRequestForm[]> {
  // const applications = reactive<FabRequestForm[]>([]);
  const applications = ref<FabRequestForm[]>([]);

  const formData = new FormData();
  formData.append("users", String(UserOption));
  formData.append("wafer", String(waferOption));
  formData.append("idt_type", String(idtType));
  formData.append("hs_type", String(hsType));
  formData.append("idt_layers", String(idtLayers));

  if (observer_id !== undefined) {
    formData.append("observer_id", observer_id);
  }

  if (CreatedDateStart !== null) {
    formData.append("created_date_start", CreatedDateStart);
  }

  if (CreateDateEnd !== null) {
    formData.append("created_date_end", CreateDateEnd);
  }

  // formData.append("observer_id", userId);

  const data = (await sendPostRequest(
    serverUrl + "/fab_monitoring_rev2/get_fab_requests_list",
    formData
  )) as object[];

  for (let i = 0; i < data.length; i++) {
    applications.value.push(convertKeysToCamelCase(data[i]));
  }

  return applications.value;
}

/**
 * 레이어 두께 검사: 칸마다 0 이상의 정수 하나 (DB 칼럼이 정수)
 * 2026-11-23: 예전 parseFloat 검사는 "15/5/139/10" 처럼 한 칸에 여러 값을 넣어도 앞의 15 만 보고 통과시켜,
 * 저장 단계에서야 실패했음 → 숫자만 허용
 */
export function validateIdtLayers(layers: Layer[]): boolean {
  if (layers === null || layers === undefined) {
    return true;
  }
  return layers.every((layer) => /^\d+$/.test(String(layer.thickness ?? "").trim()));
}

const LAYER_INPUT_HINT = "칸마다 숫자 하나만 입력하세요 (예: 15). 여러 층이면 IDT 종류에서 해당 구성을 고르세요.";

export function validatingForm(applciation: FabRequestForm) {
  if (!validateIdtLayers(applciation.idtLayers)) {
    ElMessage({
      message: `IDT 레이어의 두께 값이 유효하지 않습니다. ${LAYER_INPUT_HINT}`,
      type: "error",
      duration: 6000,
    });
    return false;
  }

  if (applciation.isDualIdt && !validateIdtLayers(applciation.idt2Layers)) {
    ElMessage({
      message: `M1B(IDT2) 레이어의 두께 값이 유효하지 않습니다. ${LAYER_INPUT_HINT}`,
      type: "error",
      duration: 6000,
    });
    return false;
  }

  if (!validateIdtLayers(applciation.pstLayers)) {
    ElMessage({
      message: "PST 레이어의 두께 값이 유효하지 않습니다. 값을 확인해주세요.",
      type: "error",
    });
    return false;
  }

  if (
    ["NS", "HS"].includes(applciation.waferType) &&
    !validateIdtLayers(applciation.tcLayers)
  ) {
    ElMessage({
      message: "TC 레이어의 두께 값이 유효하지 않습니다. 값을 확인해주세요.",
      type: "error",
    });
    return false;
  }

  return true;
}

/**
 * Checks if the given application is a DVR model and updates the note accordingly.
 *
 * @param application - The FabRequestForm object containing application details.
 * @param type - A string parameter (not currently used in logic but may be relevant in future updates).
 */
export async function dvrChecker(application: FabRequestForm, type: string) {
  if (application.isDv2) {
    if (application.note === "") {
      application.note = "DVR 해당 기종입니다.";
    } else {
      application.note += "\nDVR 해당 기종입니다.";
    }
  } else {
    let lines = application.note.split("\n");
    let newNote = "";
    for (let i = 0; i < lines.length; i++) {
      if (lines[i] !== "DVR 해당 기종입니다.") {
        if (i + 1 == lines.length) {
          newNote += lines[i];
        } else {
          newNote += lines[i] + "\n";
        }
      }
    }
    application.note = newNote;
  }
}

/**
 * Check if the give application package model is a CSP and remove bom information if package model == CSP
 *
 * @param application - The FabRequestForm object containing application details.
 * @param type - A string parameter (not currently used in logic but may be relevant in future updates).
 */
export async function packageChecker(
  application: FabRequestForm,
  type: string
) {
  if (application.packageId !== "CSP" || application.destinationId === "개발전달" ) {
    application.bom = null;
  }
}

export function checkPassivation(application: FabRequestForm) {
  if (
    application.passivationLayers.length > 0 &&
    (application.passivationLayers[0].thickness === null ||
      application.passivationLayers[0].thickness === undefined)
  ) {
    application.passivationLayers = [];
    application.passivationId = null;
    // Safe to access application.passivationLayers[0].thickness here
  }
}

export async function partialUpdateForm(application: FabRequestForm) : Promise<FabRequestForm> {
  const url = serverUrl +
        "/fab_monitoring_rev2/update_fab_request_partial/" +
        application.productName;

  try {
    if (application.wantedFabFinishDate !== undefined) {
      application.wantedFabFinishDate = formatDateTime(
        application.wantedFabFinishDate
      );
    }
    if (application.wantedFabStartDate !== undefined) {
      application.wantedFabStartDate = formatDateTime(
        application.wantedFabStartDate
      );
    }

    if (application.idtMaskArrivalDate !== undefined) {
      application.idtMaskArrivalDate = formatDateTime(
        application.idtMaskArrivalDate
      );
    }
    if (application.pstMaskArrivalDate !== undefined) {
      application.pstMaskArrivalDate = formatDateTime(
        application.pstMaskArrivalDate
      );
    }

    const app = convertKeysToPEP8(application); 
      const response = await axios.post(url, app);

      // 성공 알림
      ElNotification({
        title: "성공",
        message: "의뢰서가 성공적으로 업데이트되었습니다.",
        type: "success",
      });


    return  convertPep8ToCamelCase2(response.data) as FabRequestForm;

  } catch (error) {
    if (error.response) {
      console.log(error);
      const status = error.response.status;
      const errorMessage =
        error.response.data?.detail || "알 수 없는 서버 에러가 발생했습니다.";

      // 사용자에게 알림
      ElNotification({
        title: `에러 (HTTP ${status})`,
        message: errorMessage,
        type: "error",
      });

      console.error("상세 에러 데이터:", error.response.data);
    } else if (error.request) {
      // 서버에 요청이 도달하지 않음
      ElNotification({
        title: "네트워크 오류",
        message:
          "서버로부터 응답을 받을 수 없습니다. 네트워크 상태를 확인하세요.",
        type: "error",
      });

      console.error("요청 객체:", error.request);
    } else {
      // 설정 중 에러
      ElNotification({
        title: "요청 설정 에러",
        message: `요청 처리 중 문제가 발생했습니다: ${error.message}`,
        type: "error",
      });

      console.error("에러 메시지:", error.message);
    }
  }
}

export function ValChkBeforeSending(
  application: FabRequestForm,
  type: string
): FabRequestForm {
  if (validatingForm(application)) {
    packageChecker(application, type);
    checkPassivation(application);
    let checkedApplication = {...application}
    if (application.wantedFabFinishDate !== undefined) {
        checkedApplication.wantedFabFinishDate = formatDateTime(
          application.wantedFabFinishDate
        );
      }

     if (application.wantedFabStartDate !== undefined) {
        checkedApplication.wantedFabStartDate = formatDateTime(
          application.wantedFabStartDate
        );
      }

      if (application.idtMaskArrivalDate !== undefined) {
        checkedApplication.idtMaskArrivalDate = formatDateTime(
          application.idtMaskArrivalDate
        );
      }
      if (application.pstMaskArrivalDate !== undefined) {
        checkedApplication.pstMaskArrivalDate = formatDateTime(
          application.pstMaskArrivalDate
        );
      }

      // Check BOM
      if (
        application.bom?.epoxy &&
        (
          !application.bom.epoxy.modelName || // "", null, undefined 모두 체크됨
          application.bom.epoxy.code === undefined || application.bom.epoxy.code === null
        )
      ) {
        checkedApplication.bom.epoxy = undefined
      }
    return checkedApplication as FabRequestForm;
  } else {
    ElNotification({
          title: `에러)`,
          message:"Before Submit 유효성 검사 실패: 폼이 유효하지 않습니다.",
          type: "error",
        });
    return null; 
  }
}

export async function sendingForm(application: FabRequestForm, type: string) : Promise<FabRequestForm> {
  if (validatingForm(application)) {
    let url = ""; // 조건문 외부에서 선언
    console.log('type :::', type);
    if (type === "submit") {
      url = serverUrl + "/fab_monitoring_rev2/create_fab_request";
    } else if (type === "partial update")
      url =
        serverUrl +
        "/fab_monitoring_rev2/update_fab_request_partial/" +
        application.productName;
    else {
      url =
        serverUrl +
        "/fab_monitoring_rev2/update_fab_request/" +
        application.currentProductName;
    }

    try {
      // 업데이트(재투입 포함) 시 수정자 기록
      if (type !== "submit") {
        application.updaterId = getUserId();
      }
      const app = convertKeysToPEP8(application); 
      const response = await axios.post(url, app);
      // 성공 알림
      ElNotification({
        title: "성공",
        message:
          type === "submit"
            ? "의뢰서가 성공적으로 제출되었습니다."
            : "의뢰서가 성공적으로 업데이트되었습니다.",
        type: "success",
      });
      return convertPep8ToCamelCase2(response.data) as FabRequest;
    } catch (error) {
      if (error.response) {
        console.log(error);
        const status = error.response.status;
        const errorMessage =
          error.response.data?.detail || "알 수 없는 서버 에러가 발생했습니다.";

        // 사용자에게 알림
        ElNotification({
          title: `에러 (HTTP ${status})`,
          message: errorMessage,
          type: "error",
        });

        console.error("상세 에러 데이터:", error.response.data);
      } else if (error.request) {
        // 서버에 요청이 도달하지 않음
        ElNotification({
          title: "네트워크 오류",
          message:
            "서버로부터 응답을 받을 수 없습니다. 네트워크 상태를 확인하세요.",
          type: "error",
        });

        console.error("요청 객체:", error.request);
      } else {
        // 설정 중 에러
        ElNotification({
          title: "요청 설정 에러",
          message: `요청 처리 중 문제가 발생했습니다: ${error.message}`,
          type: "error",
        });

        console.error("에러 메시지:", error.message);
      }
    }
  }
}

export function initFabApplication() {
  // reactive로 초기화
  const fabApplication = reactive<FabApplicationInterface>({
    uuid: "",
    id: "",
    group: "",
    process: "",
    priority: "",
    packageType: "",
    modelName: "",
    purpose: "",
    isAoi: false,
    destination: "",
    quantity: 0,
    code: "",
    fabInsertDate: "",
    fabFinishDate: "",
    waferCompany: "",
    waferAngle: "",
    waferThickness: "",
    waferType: "",
    machineName: "",
    condition: "",
    idtThickness: "",
    packageName: "",
    moldingName: "",
    moldingCode: "",
    designerConfirm: "",
    weekNumber: 0,
    createdData: "",
    expectStartDate: "",
    expectFinishDate: "",
    hsWaferInfo: "",
    wantedFabStartDate: "",
    wantedFabFinishDate: "",
    realStartDate: "",
    realFinishDate: "",
    designer: "",
    designerId: "",
    requester: "",
    requesterId: "",
    lotStatus: [],
    maxHistorySeq: 0,
    hanoiIndex: 0,
    hanoiOperation: "",
    hanoiOperationStart: "",
    hanoiSiteIn: "",
    hanoiStep: "",
    hanoiTransite: false,
    feIndex: 0,
    feOperation: "",
    feOperationStart: "",
    feSiteIn: "",
    estToHanoi: "",
    status: "",
    note: "",
    result: "",
    step1Operation: "",
    step1OperationStart: "",
    step1SiteIn: "",
    step1LotId: "",
    step2Operation: "",
    step2OperationStart: "",
    step2SiteIn: "",
    step2LotId: "",
    step3Operation: "",
    step3OperationStart: "",
    step3SiteIn: "",
    step3LotId: "",
    step4Operation: "",
    step4OperationStart: "",
    step4SiteIn: "",
    step4LotId: "",
    step5Operation: "",
    step5OperationStart: "",
    step5SiteIn: "",
    step5LotId: "",
  });

  return { fabApplication };
}

export async function getApplicationByModelName(
  application: FabApplicationInterface,
  modelName: string
) {
  try {
    const form = new FormData();
    form.append("model_name", modelName);
    const url = "fab_monitoring/get_fab_request_by_model_name";
    const response = await axios.post(url, form);
    Object.assign(application, convertKeysToCamelCase(response.data));
  } catch (error) {
    console.log(error);
  }
}

function findFinalLotStats(lot: LotStatus, depth: number) {
  if (lot !== undefined && lot.child !== null) {
    return findFinalLotStats(lot.child, depth + 1);
  } else {
    if (depth >= 5) {
      // console.log(`${depth}  ${lot.operation.name} -- ${lot.operation.operationId} -- ${lot.operation.siteId}`)
      if (
        ["OP_TRANSIT", "OR002", "OC460"].includes(lot.operation.operationId)
      ) {
        return true;
      } else {
        return false;
      }
    } else {
      return false;
    }
  }
}

export function getAngleAndThick(waferInfo: string, sawType: SawType) {}

export function getRunningFabReqeust(applicationList: FabApplicationForm[]) {
  const filteredApp = ref<FabApplicationForm[]>([]);
  // 모든 lot 이 끝까지 가고,
  // depth 가 5에서 완료된 공정일 경우만 true

  // 모든 Fab Application 을 읽고
  for (let i = 0; i < applicationList.length; i++) {
    // 그중에 Lot Status 가 1개 이상이고.
    if (applicationList[i].lotStatus.length > 0) {
      // lot status 에서 데이터를 찾아오는데 !
      // hanoi csp 에서 공정이 모두 끝까지 갔다 안갔나를 확인할때 사용하는 함수
      let isFinish = true;
      for (let j = 0; j < applicationList[i].lotStatus.length; j++) {
        if (applicationList[i].lotStatus[j].hanoiCsp === null) {
          isFinish = false;
          break;
        } else {
          const result = findFinalLotStats(
            applicationList[i].lotStatus[j].hanoiCsp,
            1
          );
          if (!result) {
            isFinish = false;
            break;
          }
        }
      }
      if (!isFinish) {
        filteredApp.value.push(applicationList[i]);
      }
    } else {
      filteredApp.value.push(applicationList[i]);
    }
  }

  return filteredApp.value;
}

export function getRunningFabReqeustRev2(applicationList: FabRequest[]) {
  const filteredApp = ref<FabRequest[]>([]);
  // 모든 lot 이 끝까지 가고,
  // depth 가 5에서 완료된 공정일 경우만 true

  // 모든 Fab Application 을 읽고
  for (let i = 0; i < applicationList.length; i++) {
    // console.log(`Application Number ${i}`)
    // 그중에 Lot Status 가 1개 이상이고.
    if (applicationList[i].lotStatus.length > 0) {
      // lot status 에서 데이터를 찾아오는데 !
      // hanoi csp 에서 공정이 모두 끝까지 갔다 안갔나를 확인할때 사용하는 함수
      let isFinish = true;
      for (let j = 0; j < applicationList[i].lotStatus.length; j++) {
        if (applicationList[i].lotStatus[j].hanoiCsp === null) {
          isFinish = false;
          break;
        } else {
          const result = findFinalLotStats(
            applicationList[i].lotStatus[j].hanoiCsp,
            1
          );
          if (!result) {
            isFinish = false;
            break;
          }
        }
      }
      if (!isFinish) {
        filteredApp.value.push(applicationList[i]);
      }
    } else {
      filteredApp.value.push(applicationList[i]);
    }
  }

  return filteredApp.value;
}

export function calFabOutLeadTime(fabApp: FabRequestForm, sawTypeId: string) {
  let expectedDate = 9;

  if (sawTypeId === "NS") {
    expectedDate = 7;
    if (fabApp.packageId === "CSP") {
      if (fabApp.isDualIdt) {
        expectedDate = 9;
      } else {
        expectedDate = 7;
      }
    } else if (fabApp.packageId === "WLP") {
      expectedDate = 7;
    } else if (fabApp.packageId === "BDMP") {
      expectedDate = 9;
    }
  } else if (sawTypeId === "TC") {
    expectedDate = 10;
    if (fabApp.packageId === "CSP") {
      if (fabApp.isMst) {
        expectedDate = 13;
      } else {
        expectedDate = 10;
      }
    } else if (fabApp.packageId === "WLP") {
      expectedDate = 10;
    } else if (fabApp.packageId === "BDMP") {
      expectedDate = 12;
    }
  } else {
    expectedDate = 12;
    if (fabApp.packageId === "CSP") {
      expectedDate = 12;
    } else if (fabApp.packageId === "WLP") {
      expectedDate = 12;
    } else if (fabApp.packageId === "BDMP") {
      expectedDate = 14;
    }
  }
  return expectedDate;
}

export function addWorkdays(startDate: Date, numDays: number): Date {
  const date = new Date(startDate);
  let daysAdded = 0;

  const holidays = new Set(holidaysList);

  while (daysAdded < numDays) {
    date.setDate(date.getDate() + 1); // 하루를 더함
    // 주말이 아니면 daysAdded를 증가시킴
    if (date.getDay() !== 0 && date.getDay() !== 6 && !isHoliday(date, holidays)) {
      daysAdded++;
    }
  }
  return date;
}

export async function uploadPackageEvidence(productName: string, file: File) {
  const form = new FormData();
  form.append("product_name", productName);
  form.append("file", file);

  const url = serverUrl + "/fab_package_evidence/upload_package_evidence";

  const res = await axios.post(url, form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return convertPep8ToCamelCase2(res.data);
}

export async function getPackageEvidence(productName: string) {
  const form = new FormData();
  form.append("product_name", productName);

  const url = serverUrl + "/fab_package_evidence/get_package_evidence";

  const res = await axios.post(url, form, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  // 없으면 null 반환
  return res.data ? convertPep8ToCamelCase2(res.data) : null;
}

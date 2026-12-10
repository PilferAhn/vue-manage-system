<template>
  <!-- <div v-if="username === '이정민'"> -->
  <el-form :model="applicationData" :rules="rules" label-position="top" label-width="100px" ref="applicationForm">

    <div class="container" v-if="!loading">
      <el-row :gutter="20">
        <el-col :span="24">
          <el-card>
            <div style="text-align: right;">

            </div>
          </el-card>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="24">
          <el-card>
            <div style="text-align:center;">
              <span style="font-size: 25px; font-weight: bold;"> 변경품 / New Model 투입 의뢰서</span><br />
              <span style="font-size: 25px; font-weight: bold;">[Yêu cầu input new model/ sản phẩm thay đổi]</span>
            </div>
          </el-card>
          <el-card>
            <table class="custom-top-table">
              <colgroup>
                <col style="width: 11%;" />
                <col style="width: 10%;" />
                <col style="width: 10%;" />
                <col style="width: 10%;" />
                <col style="width: 19%;" />

                <col style="width: 10%;" />
                <col style="width: 10%;" />
                <col style="width: 10%;" />
                <col style="width: 10%;" />
              </colgroup>

              <tbody>
                <tr>
                  <td colspan="1" class="hcell" style="background-color: #ff00ff;">Model<br />기종명</td>
                  <td colspan="2">
                    {{ `${formData.default_modelName}` }}
                  </td>

                  <td colspan="1" class="hcell" style="background-color: #ff00ff;">Người yêu cầu<br />의뢰인</td>
                  <td colspan="1"> {{ formData.default_requireName }} </td>
                  <td colspan="1" class="hcell" style="background-color: #ff00ff;">Ngày yêu cầu<br />의뢰날짜</td>
                  <td colspan="3"> {{ formData.default_requireDate }}</td>
                </tr>
                <tr>
                  <td colspan="1" class="hcell">Số lượng yêu cầu <br />
                    의뢰수량</td>

                  <td colspan="2">
                    {{ formData.default_requireAmount }}
                  </td>



                  <td colspan="1" class="hcell">Yêu cầu packing
                    <br />포장요구사항
                  </td>
                  <td colspan="5">{{ formData.default_pkgRequirement }}
                  </td>

                </tr>
                <tr>
                  <td colspan="1" class="hcell">Product Size</td>
                  <td colspan="2" style="background-color: #f0f9ff;">
                    {{ `${formData.default_productSize}` }}

                  </td>

                  <td colspan="1" class="hcell" style="background-color: #ff00ff;">mục đích test<br />
                    실험목적</td>
                  <td colspan="5">
                    {{ `${formData.default_purpose}` }}

                  </td>
                </tr>

              </tbody>
            </table>
          </el-card>


          <!-- 2026-12-09: 작성 화면(CspRequestTemplate.vue)과 같은 항목·배치로 맞춤 (읽기 전용) -->
          <el-card>
            <div style="text-align: right;">
              상태: {{ formData.form_status || '-' }}
            </div>
            <table class="custom-table">
              <colgroup>
                <col style="width: 11%;" />
                <col style="width: 10%;" />
                <col style="width: 10%;" />
                <col style="width: 10%;" />
                <col style="width: 19%;" />

                <col style="width: 10%;" />
                <col style="width: 10%;" />
                <col style="width: 10%;" />
                <col style="width: 10%;" />
              </colgroup>

              <tbody>
                <tr>
                  <td colspan="1" class="hcell">Loại hình <br /> 유형</td>
                  <td colspan="1" class="hcell">Hạng mục
                    <br /> 항목
                  </td>
                  <td colspan="7" class="hcell">Quy cách
                    <br /> 규격
                  </td>
                </tr>

                <!-- MERERIAL System -->
                <tr>
                  <td colspan="1" rowspan="14" class="hcell">Vật liệu
                    <br />
                    자재
                  </td>
                  <td colspan="1" rowspan="4" class="hcell">System <br /> 시스템</td>
                  <td colspan="1" rowspan="4" class="hcell" style="background-color: #ff00ff;">ERP BOM</td>
                  <td colspan="1" style="background-color: #ff00ff;">WAFER</td>
                  <td colspan="1">{{ txt(formData.system_erp_wafer) }}</td>
                  <td colspan="1" rowspan="4" class="hcell" style="background-color: #ff00ff;">MES CODE
                  </td>
                  <td colspan="1" style="background-color: #ff00ff;">
                    WAFER
                  </td>
                  <td colspan="2">{{ txt(formData.system_mes_wafer) }}</td>
                </tr>
                <tr>
                  <td colspan="1" style="background-color: #ff00ff;">PKG/PCB</td>
                  <td colspan="1">{{ txt(formData.system_erp_pkg) }}</td>
                  <td colspan="1" style="background-color: #ff00ff;">PKG/PCB</td>
                  <td colspan="2">{{ txt(formData.system_mes_pkg) }}</td>
                </tr>
                <tr>
                  <td colspan="1" style="background-color: #ff00ff;">EPOXY</td>
                  <td colspan="1">{{ txt(formData.system_erp_epoxy) }}</td>
                  <td colspan="1" style="background-color: #ff00ff;">EPOXY</td>
                  <td colspan="2">{{ txt(formData.system_mes_epoxy) }}</td>
                </tr>
                <tr>
                  <td colspan="2" style="background-color:white;"></td>
                  <td colspan="1" style="background-color: #ff00ff;">AU WIRE</td>
                  <td colspan="2">{{ txt(formData.system_mes_auwire) }}</td>
                </tr>

                <!-- MERERIAL Wafer -->
                <tr>
                  <td rowspan="7" class="hcell">
                    Wafer
                  </td>
                  <td class="hcell">
                    SiN Open Size(개구부)
                  </td>
                  <td colspan="6" class="multiline">{{ txt(formData.wafer_sin) }}</td>
                </tr>
                <tr>
                  <td class="hcell" style="background-color: #ff00ff;">
                    Chip size
                  </td>
                  <td colspan="2">{{ txt(formData.wafer_chip_size) }}</td>
                  <td class="hcell" style="background-color: #ff00ff;">
                    Wafer Thickness
                  </td>
                  <td colspan="3">{{ txt(formData.wafer_thickness) }}</td>
                </tr>
                <tr>
                  <td class="hcell" style="background-color: #ff00ff;">
                    Wafer Angle
                  </td>
                  <td colspan="6">{{ txt(formData.wafer_angle) }}</td>
                </tr>
                <tr>
                  <td class="hcell" style="background-color: #ff00ff;">
                    PAD Type/유형
                  </td>
                  <td colspan="2">{{ txt(formData.wafer_pad_type) }}</td>
                  <td class="hcell" style="background-color: #ff00ff;">
                    Số lượng gửi <br />
                    발송수량
                  </td>
                  <td colspan="3">{{ txt(formData.wafer_send_quantity) }}</td>
                </tr>
                <tr>
                  <td class="hcell" style="background-color: #ff00ff;">
                    MES Code
                  </td>
                  <td colspan="2">{{ txt(formData.system_mes_wafer) }}</td>
                  <td class="hcell" style="background-color: #ff00ff;">
                    Wafer Mark
                  </td>
                  <td colspan="3">{{ txt(formData.wafer_mark) }}</td>
                </tr>
                <tr>
                  <td class="hcell" style="background-color: #ff00ff;">
                    Wafer LOT NO
                  </td>
                  <td colspan="2">{{ txt(formData.wafer_lot_no) }}</td>
                  <td class="hcell" style="background-color: #ff00ff;">
                    Chip Qty
                  </td>
                  <td colspan="3">{{ `${txt(formData.wafer_chip_qty)}*${txt(formData.wafer_send_quantity)}` }}</td>
                </tr>
                <tr>
                  <td class="hcell" style="background-color: #ff00ff;">
                    BOX ID
                  </td>
                  <td colspan="6">{{ txt(formData.box_id) }}</td>
                </tr>

                <!-- MERERIAL PKG -->
                <tr>
                  <td rowspan="3" class="hcell">
                    PKG
                  </td>
                  <td class="hcell">
                    PKG <br /> Số hàng * Số cột
                  </td>
                  <td colspan="2">
                    <div v-for="(file, index) in filesetSS1" :key="index" class="file-link"
                      @click="downloadFile(file)">{{ file.file_name }}</div>
                  </td>
                  <td class="hcell" style="background-color: #ff00ff;">
                    ERP Code
                  </td>
                  <td colspan="3">{{ txt(formData.system_erp_wafer) }}</td>
                </tr>
                <tr>
                  <td class="hcell">
                    DMC
                  </td>
                  <td colspan="2">
                    <el-checkbox :label="'YES'" :true-label="'YES'" :false-label="''" v-model="formData.pkg_dmc"
                      class="ro">YES</el-checkbox>
                    <el-checkbox :label="'NO'" :true-label="'NO'" :false-label="''" v-model="formData.pkg_dmc"
                      class="ro">NO</el-checkbox>
                  </td>
                  <td class="hcell" style="background-color: #ff00ff;">
                    Chât liệu <br /> 재질
                  </td>
                  <td colspan="3">{{ txt(formData.pkg_meterial) }}</td>
                </tr>
                <tr>
                  <td class="hcell">
                    Mục chú ý <br />주의사항
                  </td>
                  <td colspan="6" class="multiline">{{ txt(formData.pkg_note) }}</td>
                </tr>

                <!-- 중점공정 -->
                <tr>
                  <td rowspan="15" class="hcell">
                    Trọng tâm công đoạn <br />
                    중점공정
                  </td>
                  <td class="hcell" colspan="1" rowspan="2">
                    B/B
                  </td>
                  <td class="hcell" colspan="1" style="background-color: #ff00ff;">
                    BALL SIZE
                  </td>
                  <td colspan="6">{{ txt(formData.bb_ballsize) }}</td>
                </tr>
                <tr>
                  <td class="hcell" colspan="1">
                    Bump Map
                  </td>
                  <td colspan="6">
                    <el-checkbox :label="'All Bump'" :true-label="'All Bump'" :false-label="''"
                      v-model="formData.bump_map" class="ro">All Bump</el-checkbox>
                    <!-- 작성 화면이 "Bump Map File" 선택을 'Marking WHC' 값으로 저장함 -->
                    <el-checkbox :label="'Marking WHC'" :true-label="'Marking WHC'" :false-label="''"
                      v-model="formData.bump_map" class="ro">Bump Map File</el-checkbox>
                  </td>
                </tr>
                <tr>
                  <td class="hcell" colspan="1">
                    B/G
                  </td>
                  <td class="hcell" colspan="1">
                    Thickness <br />
                    B/G 를 하는것만 작성
                  </td>
                  <td colspan="2" style="background-color: #f0f9ff;">{{ txt(formData.bg_thickness) }}</td>
                  <td class="hcell" colspan="1">
                    Độ dày sau B/G <br />
                    B/G후두께
                  </td>
                  <td colspan="3" style="background-color: #f0f9ff;">{{ txt(formData.bg_afterthickness) }}</td>
                </tr>
                <tr>
                  <td class="hcell" colspan="1">
                    D/C
                  </td>
                  <td class="hcell" colspan="1">
                    Phân loại chất liệu<br />
                    / 날 두께
                  </td>
                  <td colspan="1" style="background-color: #f0f9ff;">{{ txt(formData.dc_meterial) }}</td>
                  <td colspan="1" style="background-color: #f0f9ff;">{{ txt(formData.dc_blade_thickness) }}</td>
                  <td class="hcell" colspan="1">
                    DicingLine<br />
                    Thickness
                  </td>
                  <td colspan="3" style="background-color: #f0f9ff;">{{ txt(formData.dc_thickness) }}</td>
                </tr>

                <tr>
                  <td class="hcell" rowspan="2" colspan="1">
                    F/B
                  </td>
                  <td class="hcell" colspan="1">
                    Hướng lắp ráp FB<br />
                    FB 조립 방향
                    <span>
                      （photo size：4cm*?cm）
                    </span>
                  </td>
                  <td colspan="2">
                    <div style="display: flex;">
                      <div v-for="(img, index) in existingFB1" :key="'existing-' + index" class="img-box">
                        <img :src="img.url" style="max-width:200px;" />
                      </div>
                      <div class="text-box multiline">{{ txt(formData.fb_direction) }}</div>
                    </div>
                  </td>
                  <td class="hcell" colspan="1">
                    Mục chú ý <br />
                    주의사항
                  </td>
                  <td colspan="3">
                    <div style="display: flex;">
                      <div v-for="(img, index) in existingFB2" :key="'existing-' + index" class="img-box">
                        <img :src="img.url" style="max-width:200px;" />
                      </div>
                      <div class="text-box multiline">{{ txt(formData.fb_note) }}</div>
                    </div>
                  </td>
                </tr>

                <tr>
                  <td class="hcell" colspan="1">
                    F/B#1
                    <br />
                    (Wafer mapdata 정보)
                  </td>
                  <td>
                    MAP Name
                    <div class="text-box multiline">{{ txt(formData.fb_1_numbering) }}</div>
                  </td>
                  <td colspan="1">
                    <div style="display: flex;">
                      <div v-for="(img, index) in existingFB3" :key="'existing-' + index" class="img-box">
                        <img :src="img.url" style="max-width:200px;" />
                      </div>
                    </div>
                  </td>
                  <td class="hcell" colspan="1">
                    F/B#2
                    <br />
                    (Numbering SPL)
                  </td>
                  <td colspan="3">
                    <div style="display: flex;">
                      <div v-for="(img, index) in existingFB4" :key="'existing-' + index" class="img-box">
                        <img :src="img.url" style="max-width:200px;" />
                      </div>
                      <div class="text-box multiline">{{ txt(formData.fb_2_spl) }}</div>
                    </div>
                  </td>
                </tr>

                <tr>
                  <td class="hcell" colspan="1">
                    M/K
                  </td>
                  <td class="hcell" colspan="1">
                    Marking <br />
                    Hình phương hướng<br />
                    <span style="font-size: 8px;">
                      （photo size：3cm*4cm）
                    </span>
                  </td>
                  <td colspan="2">
                    <div style="display: flex;">
                      <div v-for="(img, index) in existingMK1" :key="'existing-' + index" class="img-box">
                        <img :src="img.url" style="max-width:200px;" />
                      </div>
                      <!-- 작성 화면에는 이 글 칸이 없지만, 예전 의뢰서의 마킹 메모(mk_marking)가 있으면 보여 줌 -->
                      <div v-if="txt(formData.mk_marking)" class="text-box multiline">{{ txt(formData.mk_marking) }}</div>
                    </div>
                  </td>
                  <td class="hcell" colspan="1">
                    Mục chú ý <br />
                    주의사항
                  </td>
                  <td colspan="3">
                    <el-checkbox :label="'Marking WTC'" :true-label="'Marking WTC'" :false-label="''"
                      v-model="formData.mk_note" class="ro">Marking WTC</el-checkbox>
                    <el-checkbox :label="'Marking WHC'" :true-label="'Marking WHC'" :false-label="''"
                      v-model="formData.mk_note" class="ro">Marking WHC</el-checkbox>
                    <el-checkbox :label="'Marking VC'" :true-label="'Marking VC'" :false-label="''"
                      v-model="formData.mk_note" class="ro">Marking VC</el-checkbox>
                  </td>
                </tr>

                <tr>
                  <td class="hcell" colspan="1">
                    P/D
                  </td>
                  <td class="hcell" colspan="1">
                    Dicing Line Size
                  </td>
                  <td colspan="2" style="background-color: #f0f9ff;">{{ txt(formData.pd_dicing_line_size) }}</td>
                  <td class="hcell" colspan="1">
                    Mục chú ý <br />
                    주의사항
                  </td>
                  <td colspan="3" class="multiline">{{ txt(formData.pd_note) }}</td>
                </tr>

                <tr>
                  <td class="hcell" rowspan="5" colspan="1">
                    E/L
                  </td>
                  <td class="hcell" colspan="1">
                    IR Test<br />
                    측정여부
                  </td>
                  <td colspan="2">
                    <el-checkbox :label="'YES'" :true-label="'YES'" :false-label="''" v-model="formData.el_ir_test"
                      class="ro">YES</el-checkbox>
                    <el-checkbox :label="'NO'" :true-label="'NO'" :false-label="''" v-model="formData.el_ir_test"
                      class="ro">NO</el-checkbox>
                  </td>
                  <td class="hcell" colspan="1">
                    E/L JIG<br />
                    version
                  </td>
                  <td colspan="3">
                    <el-checkbox :label="'MP'" :true-label="'MP'" :false-label="''" v-model="formData.el_jig_vers"
                      class="ro">MP</el-checkbox>
                    <el-checkbox :label="'NEW'" :true-label="'NEW'" :false-label="''" v-model="formData.el_jig_vers"
                      class="ro">NEW</el-checkbox>
                  </td>
                </tr>
                <tr>
                  <td class="hcell" colspan="1">
                    Jig S_para 측정 여부
                  </td>
                  <td colspan="2">
                    <el-checkbox :label="'Y'" :true-label="'Y'" :false-label="''" v-model="formData.el_jig_spara"
                      class="ro">Y</el-checkbox>
                    <el-checkbox :label="'N'" :true-label="'N'" :false-label="''" v-model="formData.el_jig_spara"
                      class="ro">N</el-checkbox>
                  </td>
                  <td class="hcell" colspan="1">
                    EVB 전달 여부
                  </td>
                  <td colspan="3" class="multiline">{{ txt(formData.el_evb_flag) }}</td>
                </tr>
                <tr>
                  <td class="hcell" colspan="1">
                    JIG 측정 수량 <br />
                    (Q'ty Jig S-para)
                  </td>
                  <td colspan="6" class="multiline">{{ txt(formData.el_qty) }}</td>
                </tr>
                <tr>
                  <td class="hcell" colspan="1">
                    Cách liên kết JIG<br />
                    연결방식
                  </td>
                  <td colspan="2">
                    <div style="display: flex;">
                      <div v-for="(img, index) in existingJIG1" :key="'existing-' + index" class="img-box">
                        <img :src="img.url" style="max-width:200px;" />
                      </div>
                      <div v-if="linkMethodText" class="text-box multiline">{{ linkMethodText }}</div>
                    </div>
                  </td>
                  <td class="hcell" colspan="1">
                    EVB Setup Port
                  </td>
                  <td colspan="3">
                    <div style="display: flex;">
                      <div v-for="(img, index) in existingEV1" :key="'existing-' + index" class="img-box">
                        <img :src="img.url" style="max-width:200px;" />
                      </div>
                      <div v-if="txt(formData.el_EVB_setup_port)" class="text-box multiline">{{ txt(formData.el_EVB_setup_port) }}</div>
                    </div>
                  </td>
                </tr>
                <tr>
                  <td class="hcell" colspan="1">
                    Packing Carrier Tape
                  </td>
                  <td colspan="2" style="background-color: #f0f9ff;">{{ txt(formData.el_carrier_tape) }}</td>
                  <td class="hcell" colspan="1">
                    Hướng packing <br />
                    포장 방향
                  </td>
                  <td colspan="3">
                    <el-checkbox :label="'default'" :true-label="'default'" :false-label="''"
                      v-model="formData.pak_direction" class="ro">표준 방향</el-checkbox>
                    <el-checkbox :label="'QPX'" :true-label="'QPX'" :false-label="''" v-model="formData.pak_direction"
                      class="ro">QPX 방향</el-checkbox>
                  </td>
                </tr>

                <tr>
                  <td class="hcell" rowspan="1" colspan="1">
                    Analysis FA
                  </td>
                  <td class="hcell" colspan="1">
                    Item /항목
                  </td>
                  <td class="hcell" colspan="1">
                    LCR 측정 필요 여부
                  </td>
                  <td>
                    <el-checkbox :label="'Y'" :true-label="'Y'" :false-label="''" v-model="formData.analysis_fa_lcr"
                      class="ro">Y</el-checkbox>
                    <el-checkbox :label="'N'" :true-label="'N'" :false-label="''" v-model="formData.analysis_fa_lcr"
                      class="ro">N</el-checkbox>
                  </td>
                  <td class="hcell" colspan="1">
                    추가 분석 요청 사항
                  </td>
                  <td colspan="3" class="multiline">{{ txt(formData.analysis_fa_item) }}</td>
                </tr>
                <tr>
                  <td class="hcell" rowspan="1" colspan="1">
                    Độ tin cậy <br />
                    신뢰성
                  </td>
                  <td class="hcell" colspan="1">
                    Item /항목
                  </td>
                  <td colspan="6">
                    <el-checkbox-group v-model="dotincay" size="small" class="readonly-checkbox">
                      <el-checkbox v-for="item in columnOptionsMap.reliability_items.value" :key="item.value"
                        class="ro" :label="item.label" />
                    </el-checkbox-group>
                  </td>
                </tr>
                <tr>
                  <td class="hcell">
                    기타<br />
                    Khác
                  </td>
                  <td colspan="2" class="hcell">
                    Did you check CER 0-2?
                  </td>
                  <td colspan="6">
                    <el-checkbox :label="'YES'" :true-label="'YES'" :false-label="''"
                      v-model="formData.others_cer_check" class="ro">YES</el-checkbox>
                    <el-checkbox :label="'NO'" :true-label="'NO'" :false-label="''" v-model="formData.others_cer_check"
                      class="ro">NO</el-checkbox>
                  </td>
                </tr>
                <tr>
                  <td class="hcell" :rowspan="attachRows">
                    첨부파일
                  </td>
                  <td class="hcell" colspan="2">
                    DataSheet
                  </td>
                  <td colspan="6">
                    <div v-for="(file, index) in filesetMWA1" :key="index" class="file-link"
                      @click="downloadFile(file)">{{ file.file_name }}</div>
                  </td>
                </tr>
                <!-- 예전 양식의 첨부 (작성 화면에는 올리는 칸이 없음): 파일이 있는 의뢰서만 표시 -->
                <tr v-if="filesetPMAP1.length">
                  <td class="hcell" colspan="2">
                    PKG MAP
                  </td>
                  <td colspan="6">
                    <div v-for="(file, index) in filesetPMAP1" :key="index" class="file-link"
                      @click="downloadFile(file)">{{ file.file_name }}</div>
                  </td>
                </tr>
                <tr v-if="filesetWMAP1.length">
                  <td class="hcell" colspan="2">
                    WAFER MAP
                  </td>
                  <td colspan="6">
                    <div v-for="(file, index) in filesetWMAP1" :key="index" class="file-link"
                      @click="downloadFile(file)">{{ file.file_name }}</div>
                  </td>
                </tr>
              </tbody>
            </table>
            <div>
              <span>
                이미지 엑셀 삽입 실사이즈
              </span>
            </div>

            <!-- 이미지 원사이즈 출력 -->
            <div v-for="(file, index) in existingFB1" :key="index"
              style="position: relative; display: inline-block; margin: 10px;">
              <div>FB 조립방향 {{ index + 1 }}</div>
              <img :src="file.url" />
            </div>
            <div v-for="(file, index) in existingFB2" :key="index"
              style="position: relative; display: inline-block; margin: 10px;">
              <div>F/B주의사항 {{ index + 1 }}</div>
              <img :src="file.url" />
            </div>

            <div v-for="(file, index) in existingFB3" :key="index"
              style="position: relative; display: inline-block; margin: 10px;">
              <div>FB#1 NUMBERING {{ index + 1 }}</div>
              <img :src="file.url" />
            </div>
            <div v-for="(file, index) in existingFB4" :key="index"
              style="position: relative; display: inline-block; margin: 10px;">
              <div>FB#2 SPL {{ index + 1 }}</div>
              <img :src="file.url" />
            </div>
            <div v-for="(file, index) in existingMK1" :key="index"
              style="position: relative; display: inline-block; margin: 10px;">
              <div>M/K Marking{{ index + 1 }}</div>
              <img :src="file.url" />
            </div>
            <div v-for="(file, index) in existingJIG1" :key="'jig-' + index"
              style="position: relative; display: inline-block; margin: 10px;">
              <div>JIG 연결방식 {{ index + 1 }}</div>
              <img :src="file.url" />
            </div>
            <div v-for="(file, index) in existingEV1" :key="'ev-' + index"
              style="position: relative; display: inline-block; margin: 10px;">
              <div>EVB Setup Port {{ index + 1 }}</div>
              <img :src="file.url" />
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>
  </el-form>


  <!-- </div> -->


  <!-- </div> -->
</template>

<script lang="ts" setup>
import { ref, onMounted, watch, computed, reactive, Ref } from "vue";

import { useRoute } from "vue-router";

import type {
  ApplicationData,
} from "../../../interface/cspRequestFormInterface";
import { handleGetDataByModelCode, dataValidation, handleSubmitForm, getColumnData, fileDownload } from '../../../utils/cspRequestFormUtill'

import { cspRequestRules } from "./CspRequestRules";
import { collapseItemProps } from "element-plus";

const props = defineProps<{
  applicationData: ApplicationData;
  applicationType: string;
}>();
const rules = cspRequestRules;

const route = useRoute();

const formData = reactive<ApplicationData>({
  default_modelName: '',
  default_requireName: '',
  default_requireDate: '',
  default_requireAmount: '',
  default_pkgRequirement: '',
  default_productSize: '',
  default_purpose: '',

  system_erp_wafer: '',
  system_erp_pkg: '',
  system_erp_epoxy: '',

  system_mes_wafer: '',
  system_mes_pkg: '',
  system_mes_epoxy: '',

  system_mes_auwire: '',
  pkg_dmc: '',
  analysis_fa_lcr: '',


  wafer_chip_size: '',
  wafer_thickness: '',
  wafer_pad_type: '',
  wafer_send_quantity: '',
  wafer_mes_code: '',
  wafer_mark: '',
  wafer_lot_no: '',
  wafer_chip_qty: '',

  pkg_size: '',
  pkg_erp_code: '',
  pkg_meterial: '',
  pkg_note: '',

  epoxy_model: '',
  epoxy_thickness: '',

  bb_ballsize: '',

  bg_thickness: '',
  bg_afterthickness: '',

  dc_meterial: '',
  dc_blade_thickness: '',
  dc_thickness: '',
  mk_note: "",

  pd_dicing_line_size: "",
  pd_note: "",

  el_link_method: "",
  el_EVB_setup_port: "",

  analysis_fa_item: "",

  reliability_item: "",
  others_cer_check: "",
  fb_2_spl: "",
  fb_direction: "",
  fb_note: "",
  fb_1_numbering: "",
  mk_marking: "",
  form_status: "",
  box_id: "",
  bump_map: "",
  el_carrier_tape: "",
  pak_direction: "",
  wafer_sin: "",
  wafer_angle: "",
  el_ir_test: "",
  el_jig_vers: "",
  el_jig_spara: "",
  el_evb_flag: "",
  el_qty: ""
})

const selectedLots = ref<string[]>([]);
const lotsData = ref<string[]>([]);
const dotincay = ref<string[]>([])



const loading = ref(true);
const application = ref<ApplicationData>();

const username = ref('');
const today = ref('');
const todayDate = new Date();

const existingFB1 = ref<{ url: string; file_index: string; cell_name: string }[]>([]);
const existingFB2 = ref<{ url: string; file_index: string; cell_name: string }[]>([]);
const existingFB3 = ref<{ url: string; file_index: string; cell_name: string }[]>([]);
const existingFB4 = ref<{ url: string; file_index: string; cell_name: string }[]>([]);
const existingMK1 = ref<{ url: string; file_index: string; cell_name: string }[]>([]);
const existingEV1 = ref<{ url: string; file_index: string; cell_name: string }[]>([]);
const existingJIG1 = ref<{ url: string; file_index: string; cell_name: string }[]>([]);
// 첨부 파일 (서버가 준 정보: file_name, img_id …)
const filesetSS1 = ref<any[]>([]);
const filesetMWA1 = ref<any[]>([]);
const filesetPMAP1 = ref<any[]>([]);
const filesetWMAP1 = ref<any[]>([]);

/** 화면 표시용: null/undefined/'null' 은 빈칸 */
function txt(v: unknown): string {
  if (v === null || v === undefined) return "";
  const s = String(v);
  return s === "null" || s === "undefined" ? "" : s;
}

// JIG 연결방식 글: 작성 화면이 업로드 칸 안내문·❌ 까지 함께 저장하는 경우가 있어 표시할 때 빼고 보여 줌
const linkMethodText = computed(() =>
  txt(formData.el_link_method)
    .replace(/이미지를\s*드래그하거나\s*클릭해서\s*업로드하세?요?/g, "")
    .replace(/❌/g, "")
    .trim()
);

// 첨부파일 칸 줄 수: DataSheet + (예전 양식 PKG MAP / WAFER MAP 이 있으면)
const attachRows = computed(() => 1 + (filesetPMAP1.value.length ? 1 : 0) + (filesetWMAP1.value.length ? 1 : 0));


interface OptionItem {
  value: string
  label: string
}


const columnOptionsMap: Record<string, Ref<OptionItem[]>> = {
  pkg_meterial: ref([]),
  epoxy_model: ref([]),
  epoxy_thickness: ref([]),
  bg_thickness: ref([]),
  bg_afterthickness: ref([]),
  dc_meterial: ref([]),
  dc_thickness: ref([]),
  default_productSize: ref([]),
  pd_dicing_line_size: ref([]),
  wafer_pad_type: ref([]),
  reliability_items: ref([])
}


onMounted(async () => {
  const product_name = route.params.productName as string
  await handleEnter(product_name)

  const columnlist = await getColumnData();


  application.value = props.applicationData;
  username.value = localStorage.getItem('ms_username') || 'Guest';

  // 날짜 포맷 YYYY-MM-DD
  const year = todayDate.getFullYear();
  const month = String(todayDate.getMonth() + 1).padStart(2, '0');
  const date = String(todayDate.getDate()).padStart(2, '0');

  today.value = `${year}-${month}-${date}`;

  type ColumnKey = keyof typeof columnOptionsMap;
  for (const key in columnOptionsMap) {
    const columnKey = key as ColumnKey;
    columnOptionsMap[columnKey].value = columnlist
      .filter(item => item.column_name === columnKey)
      .map(item => ({
        value: item.column_value,
        label: item.column_value
      }));
  }
  loading.value = false;
});

const downloadFile = (file) => {
  fileDownload(file.img_id)
}

async function handleEnter(value) {
  // const value = modelCell.value?.innerText.trim() || "";
  // const username = ref(localStorage.getItem('ms_username'));
  const req = await handleGetDataByModelCode(value);

  if (req.default_modelName === 'false') {
    alert(value + " NOT FOUND");
    return;
  }


  // 여기서 필요한 처리 수행 (예: 저장, API 호출 등)

  if (req.reliability_item) {
    dotincay.value = req.reliability_item.split(",");
  }
  formData.default_modelName = req.default_modelName;
  formData.default_requireName = req.default_requireName;
  formData.default_requireDate = req.default_requireDate;
  formData.default_requireAmount = req.default_requireAmount;
  formData.default_pkgRequirement = req.default_pkgRequirement;
  formData.default_productSize = req.default_productSize;
  formData.default_purpose = req.default_purpose;

  formData.system_erp_wafer = req.system_erp_wafer;
  formData.system_erp_pkg = req.system_erp_pkg;
  formData.system_erp_epoxy = req.system_erp_epoxy;

  formData.system_mes_wafer = req.system_mes_wafer;
  formData.system_mes_pkg = req.system_mes_pkg;
  formData.system_mes_epoxy = req.system_mes_epoxy;

  formData.wafer_chip_size = req.wafer_chip_size;
  formData.wafer_thickness = req.wafer_thickness;
  formData.wafer_pad_type = req.wafer_pad_type;
  formData.wafer_send_quantity = req.wafer_send_quantity;
  formData.wafer_mes_code = req.wafer_mes_code;
  formData.wafer_mark = req.wafer_mark;
  formData.wafer_lot_no = req.wafer_lot_no;
  formData.wafer_chip_qty = req.wafer_chip_qty;

  formData.pkg_size = req.pkg_size;
  formData.pkg_erp_code = req.pkg_erp_code;
  formData.pkg_meterial = req.pkg_meterial;
  formData.pkg_note = req.pkg_note;

  formData.epoxy_model = req.epoxy_model;
  formData.epoxy_thickness = req.epoxy_thickness;

  formData.bb_ballsize = req.bb_ballsize;

  formData.bg_thickness = req.bg_thickness;
  formData.bg_afterthickness = req.bg_afterthickness;
  formData.dc_meterial = req.dc_meterial;
  formData.mk_note = req.mk_note;
  formData.pd_dicing_line_size = req.pd_dicing_line_size;
  formData.pd_note = req.pd_note;
  formData.el_link_method = req.el_link_method;
  formData.el_EVB_setup_port = req.el_EVB_setup_port;
  formData.analysis_fa_item = req.analysis_fa_item;
  req.reliability_item != null && (formData.reliability_item = req.reliability_item);
  req.others_cer_check != null && (formData.others_cer_check = req.others_cer_check);
  formData.fb_2_spl = req.fb_2_spl;
  formData.fb_direction = req.fb_direction;
  formData.fb_note = req.fb_note;
  formData.fb_1_numbering = req.fb_1_numbering;
  formData.mk_marking = req.mk_marking;

  formData.default_modelName = req.default_modelName
  formData.default_purpose = req.default_purpose
  formData.default_requireName = req.default_requireName

  formData.wafer_lot_no = req.wafer_lot_no
  formData.system_erp_wafer = req.system_erp_wafer
  formData.system_erp_pkg = req.system_erp_pkg
  formData.system_erp_epoxy = req.system_erp_epoxy
  formData.system_mes_wafer = req.system_mes_wafer
  formData.system_mes_pkg = req.system_mes_pkg
  formData.system_mes_epoxy = req.system_mes_epoxy
  formData.wafer_mes_code = req.system_mes_wafer
  formData.pkg_erp_code = req.system_erp_pkg

  formData.wafer_chip_qty = req.wafer_chip_qty
  formData.wafer_send_quantity = req.wafer_send_quantity
  formData.wafer_chip_size = req.wafer_chip_size
  formData.wafer_thickness = req.wafer_thickness
  formData.bb_ballsize = req.bb_ballsize
  formData.default_productSize = req.default_productSize
  formData.dc_blade_thickness = req.dc_blade_thickness
  formData.dc_thickness = req.dc_thickness
  formData.box_id = req.box_id

  // 2026-12-09: 작성 화면에만 있던 항목도 표시 (값이 없으면 빈칸)
  formData.system_mes_auwire = req.system_mes_auwire ?? '';
  formData.wafer_sin = req.wafer_sin ?? '';
  formData.wafer_angle = req.wafer_angle ?? '';
  formData.pkg_dmc = req.pkg_dmc ?? '';
  formData.bump_map = req.bump_map ?? '';
  formData.el_ir_test = req.el_ir_test ?? '';
  formData.el_jig_vers = req.el_jig_vers ?? '';
  formData.el_jig_spara = req.el_jig_spara ?? '';
  formData.el_evb_flag = req.el_evb_flag ?? '';
  formData.el_qty = req.el_qty ?? '';
  formData.el_carrier_tape = req.el_carrier_tape ?? '';
  formData.pak_direction = req.pak_direction ?? '';
  formData.analysis_fa_lcr = req.analysis_fa_lcr ?? '';
  formData.form_status = req.form_status ?? '';


  // image seting
  if (req.image_List && req.image_List.length > 0) {
    console.log(req.image_List);
    req.image_List.forEach((item) => {
      if (item.cell_name === 'FB1') {
        existingFB1.value.push(item);
      } else if (item.cell_name === 'FB2') {
        existingFB2.value.push(item);
      } else if (item.cell_name === 'FB3') {
        existingFB3.value.push(item);
      } else if (item.cell_name === 'FB4') {
        existingFB4.value.push(item);
      } else if (item.cell_name === 'MK1') {
        existingMK1.value.push(item);
      } else if (item.cell_name === 'EV1') {
        existingEV1.value.push(item);
      } else if (item.cell_name === 'JIG1') {
        existingJIG1.value.push(item);
      }
      else if (item.cell_name === 'SS1') {
        filesetSS1.value.push(item);
      } else if (item.cell_name === 'WMA1') {
        filesetMWA1.value.push(item);
      } else if (item.cell_name === 'PMAP1') {
        filesetPMAP1.value.push(item);
      } else if (item.cell_name === 'WMAP1') {
        filesetWMAP1.value.push(item);
      }
    });
  }


}
</script>

<script lang="ts">
export default {};
</script>

<style scoped>
@import "../../../assets/style/cspRequest.css";

/* 보기 화면 전용 (2026-12-09) */
.ro {
  cursor: default;
  pointer-events: none;
}
.multiline {
  white-space: pre-wrap;
}
.img-box {
  position: relative;
  display: inline-block;
  margin: 10px;
}
.text-box {
  width: 100%;
  border: 1px solid black;
  white-space: pre-wrap;
}
.file-link {
  display: inline-block;
  margin: 6px 10px;
  color: #409eff;
  text-decoration: underline;
  cursor: pointer;
}
</style>

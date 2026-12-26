<template>
  <!-- <div v-if="username === '이정민'"> -->
  <el-form :model="applicationData" :rules="rules" label-position="top" label-width="100px" ref="applicationForm" @submit.prevent>

    <!-- renderKey: 불러오기 후 표를 다시 그려 글 칸(contenteditable)에 불러온 값이 바로 보이게 함 (2026-12-09) -->
    <div class="container" v-if="!loading" :key="renderKey">
      <el-row :gutter="20">
        <el-col :span="24">
          <el-card>
            <div style="text-align: right;">
              <!-- 이전 차수 불러오기 (2026-12-09 사용자 요청: 임시저장 옆) -->
              <el-button type="success" plain @click="openLoadDialog">불러오기</el-button>
              <el-button type="primary" @click="handleTempSave">임시저장</el-button>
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

                  <td colspan="2" contenteditable="true"
                    @input="e => formDataTemp.default_requireAmount = (e.target as HTMLElement).innerText">
                    {{ formData.default_requireAmount }}
                  </td>



                  <td colspan="1" class="hcell">Yêu cầu packing
                    <br />포장요구사항
                  </td>
                  <td colspan="5" contenteditable="true"
                    @input="e => formDataTemp.default_pkgRequirement = (e.target as HTMLElement).innerText">
                    {{ formData.default_pkgRequirement }}
                  </td>

                </tr>
                <tr>
                  <td colspan="1" class="hcell">Product Size</td>
                  <td colspan="2" style="background-color: #f0f9ff;">
                    <!-- {{ `${formData.default_productSize}` }} -->
                    <el-select v-model="formData.default_productSize" placeholder="선택" class="custom-select"
                      style=" height: 100%; ">
                      <el-option v-for="item in columnOptionsMap.default_productSize.value" :key="item.value"
                        :label="item.label" :value="item.value" />
                    </el-select>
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


          <el-card>
            <div style="text-align: right;">
              출하여부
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
                  <td colspan="1">{{ `${formData.system_erp_wafer} &nbsp` }}</td>
                  <td colspan="1" rowspan="4" class="hcell" style="background-color: #ff00ff;">MES CODE
                  </td>
                  <td colspan="1" style="background-color: #ff00ff;">
                    WAFER
                  </td>
                  <td colspan="2">
                    {{ `${formData.system_mes_wafer} &nbsp` }}
                  </td>
                </tr>
                <tr>
                  <td colspan="1" style="background-color: #ff00ff;">PKG/PCB</td>

                  <td colspan="1">
                    {{ `${formData.system_erp_pkg} &nbsp` }}
                  </td>
                  <td colspan="1" style="background-color: #ff00ff;">PKG/PCB</td>
                  <td colspan="2">
                    {{ `${formData.system_mes_pkg}&nbsp` }}
                  </td>
                </tr>
                <tr>
                  <td colspan="1" style="background-color: #ff00ff;">EPOXY</td>
                  <td colspan="1">{{ `${formData.system_erp_epoxy}&nbsp` }}</td>
                  <td colspan="1" style="background-color: #ff00ff;">EPOXY</td>
                  <td colspan="2">{{ `${formData.system_mes_epoxy}&nbsp` }}</td>
                </tr>
                <tr>
                  <td colspan="2" style="background-color:white;"></td>
                  <td colspan="1" style="background-color: #ff00ff;">AU WIRE</td>
                  <td colspan="2">{{ `${formData.system_mes_auwire}&nbsp` }}</td>

                </tr>
                <!-- MERERIAL Wafer -->
                <tr>
                  <td rowspan="7" class="hcell">
                    Wafer
                  </td>
                  <td class="hcell">
                    SiN Open Size(개구부)
                    <!-- 2026-12-09 사용자 요청: 필수 항목. 비어 있으면 빨간색, 작성완료 불가 -->
                    <span class="required-mark">{{ isJa ? '* 必須' : '* 필수' }}</span>
                  </td>

                  <td colspan="6" contenteditable="true" :class="{ 'required-empty': isSinEmpty }"
                    @input="e => formDataTemp.wafer_sin = (e.target as HTMLElement).innerText">
                    {{ formData.wafer_sin }}
                  </td>

                </tr>
                <tr>

                  <td class="hcell" style="background-color: #ff00ff;">
                    Chip size
                  </td>
                  <td colspan="2">
                    {{ formData.wafer_chip_size }}
                  </td>
                  <td class="hcell" style="background-color: #ff00ff;">
                    Wafer Thickness
                  </td>
                  <td colspan="3">
                    {{ `${formData.wafer_thickness}` }}
                  </td>
                </tr>
                <tr>

                  <td class="hcell" style="background-color: #ff00ff;">
                    Wafer Angle
                  </td>
                  <td colspan="6">
                    {{ formData.wafer_angle }}
                  </td>

                </tr>

                <tr>
                  <td class="hcell" style="background-color: #ff00ff;">
                    PAD Type/유형
                  </td>
                  <td colspan="2" contenteditable="true"
                    @input="e => formDataTemp.wafer_pad_type = (e.target as HTMLElement).innerText">
                    {{ formData.wafer_pad_type }}
                  </td>
                  <td class="hcell" style="background-color: #ff00ff;">
                    Số lượng gửi <br />
                    발송수량
                  </td>
                  <td colspan="3" contenteditable="true"
                    @input="e => formDataTemp.wafer_send_quantity = (e.target as HTMLElement).innerText">
                    {{ formData.wafer_send_quantity }}
                  </td>
                </tr>

                <tr>
                  <td class="hcell" style="background-color: #ff00ff;">
                    MES Code
                  </td>

                  <td colspan="2">
                    {{ formData.system_mes_wafer }}
                  </td>
                  <td class="hcell" style="background-color: #ff00ff;">
                    Wafer Mark
                  </td>
                  <td colspan="3">
                    {{ formDataTemp.wafer_mark }}
                  </td>

                </tr>
                <tr>
                  <td class="hcell" style="background-color: #ff00ff;">
                    Wafer LOT NO
                  </td>
                  <td colspan="2">
                    <el-checkbox-group v-model="selectedLots" size="small">
                      <el-checkbox v-for="(lot, index) in lotsData" :key="index" :label="lot" border />
                    </el-checkbox-group>
                  </td>

                  <td class="hcell" style="background-color: #ff00ff;">
                    Chip Qty
                  </td>
                  <td colspan="3">
                    {{ `${formData.wafer_chip_qty}*${formDataTemp.wafer_send_quantity}` }}
                  </td>
                </tr>
                <tr>
                  <td class="hcell" style="background-color: #ff00ff;">
                    BOX ID
                  </td>
                  <td colspan="6">
                    {{ formDataTemp.box_id }}
                  </td>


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
                    <!-- {{ formData.pkg_size }} -->
                    <div>
                      <div v-for="(img, index) in existingSS1" :key="'existing-' + index"
                        style="position: relative; display: inline-block; margin: 10px;">
                        <span>{{ img.file_name }}</span>

                        <button @click.stop="removeExistingImageSS1(index)"
                          style="position: absolute; top: 0; right: 0; background: red; color: white; border: none; cursor: pointer;">
                          ❌
                        </button>
                      </div>
                      <div v-for="(file, index) in filesetSS1" :key="index"
                        style="position: relative; display: inline-block; margin: 10px;">
                        <span>{{ file.name }}</span>
                        <button @click.stop="removeImageSS1(index)"
                          style="position: absolute; top: 0; right: 0; background: red; color: white; border: none; cursor: pointer;">
                          ❌
                        </button>
                      </div>
                      <div class="drop-zone" @click="triggerFileSelect('fileInputSS1')" @drop.prevent="onDropSS1"
                        @dragover.prevent>
                        <p>파일을 드래그하거나 클릭해서 업로드하세요</p>

                        <input ref="fileInputSS1" type="file" style="display:none" @change="handleFilesChangeSS1"
                          multiple />
                      </div>

                    </div>
                  </td>
                  <td class="hcell" style="background-color: #ff00ff;">
                    ERP Code
                  </td>
                  <td colspan="3">
                    {{ formData.system_erp_wafer }}
                  </td>
                </tr>
                <tr>
                  <td class="hcell">
                    DMC
                  </td>
                  <td colspan="2">
                    <el-checkbox :label="'YES'" :true-label="'YES'" :false-label="''" v-model="formData.pkg_dmc">
                      YES
                    </el-checkbox>
                    <el-checkbox :label="'NO'" :true-label="'NO'" :false-label="''" v-model="formData.pkg_dmc">
                      NO
                    </el-checkbox>
                  </td>
                  <td class="hcell" style="background-color: #ff00ff;">
                    Chât liệu <br /> 재질
                  </td>
                  <td colspan="3" contenteditable="true"
                    @input="e => formDataTemp.pkg_meterial = (e.target as HTMLElement).innerText">
                    {{ formData.pkg_meterial }}
                  </td>
                </tr>


                <tr>

                  <td class="hcell">
                    Mục chú ý <br />주의사항
                  </td>
                  <td colspan="6" contenteditable="true"
                    @input="e => formDataTemp.pkg_note = (e.target as HTMLElement).innerText">
                    {{ formData.pkg_note }}
                  </td>
                </tr>
                <!-- <tr>
                  <td rowspan="1" class="hcell">
                    Epoxy
                  </td>
                  <td class="hcell" style="background-color: #ff00ff;">
                    Model
                  </td>
                  <td colspan="2" contenteditable="true"
                    @input="e => formDataTemp.epoxy_model = (e.target as HTMLElement).innerText">
                    {{ formData.epoxy_model }}
                  </td>
                  <td class="hcell" style="background-color: #ff00ff;">
                    Thickness
                  </td>
                  <td colspan="3" contenteditable="true"
                    @input="e => formDataTemp.epoxy_thickness = (e.target as HTMLElement).innerText">
                    {{ formData.epoxy_thickness }}
                  </td>
                </tr> -->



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
                  <td colspan="6">
                    {{ formData.bb_ballsize }}
                  </td>

                </tr>
                <tr>

                  <td class="hcell" colspan="1">
                    Bump Map
                  </td>
                  <td colspan="6" @input="e => formDataTemp.bump_map = (e.target as HTMLElement).innerText">
                    <el-checkbox :label="'All Bump'" :true-label="'All Bump'" :false-label="''"
                      v-model="formData.bump_map">
                      All Bump
                    </el-checkbox>
                    <el-checkbox :label="'Marking WHC'" :true-label="'Marking WHC'" :false-label="''"
                      v-model="formData.bump_map">
                      Bump Map File
                    </el-checkbox>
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
                  <td colspan="2" style=" background-color: #f0f9ff;">
                    <el-select v-model="formData.bg_thickness" placeholder="선택" class="custom-select"
                      style=" height: 100%; ">
                      <el-option v-for="item in columnOptionsMap.bg_thickness.value" :key="item.value"
                        :label="item.label" :value="item.value" />
                    </el-select>
                  </td>
                  <td class="hcell" colspan="1">
                    Độ dày sau B/G <br />
                    B/G후두께
                  </td>
                  <td colspan="3" style=" background-color: #f0f9ff;">
                    <el-select v-model="formData.bg_afterthickness" placeholder="선택" class="custom-select"
                      style=" height: 100%; ">
                      <el-option v-for="item in columnOptionsMap.bg_afterthickness.value" :key="item.value"
                        :label="item.label" :value="item.value" />
                    </el-select>
                  </td>
                </tr>
                <tr>

                  <td class="hcell" colspan="1">
                    D/C
                  </td>
                  <td class="hcell" colspan="1">
                    Phân loại chất liệu<br />
                    / 날 두께
                  </td>
                  <td colspan="1" style=" background-color: #f0f9ff;">
                    <el-select v-model="formData.dc_meterial" placeholder="선택" class="custom-select"
                      style=" height: 100%; ">
                      <el-option v-for="item in columnOptionsMap.dc_meterial.value" :key="item.value"
                        :label="item.label" :value="item.value" />
                    </el-select>
                  </td>
                  <td colspan="1" style=" background-color: #f0f9ff;" contenteditable="true"
                    @input="e => formDataTemp.dc_blade_thickness = (e.target as HTMLElement).innerText">
                    {{ formDataTemp.dc_blade_thickness }}
                  </td>
                  <td class="hcell" colspan="1">
                    DicingLine<br />
                    Thickness
                  </td>
                  <td colspan="3" style=" background-color: #f0f9ff;">
                    <el-select v-model="formData.dc_thickness" placeholder="선택" class="custom-select"
                      style=" height: 100%; ">
                      <el-option v-for="item in columnOptionsMap.dc_thickness.value" :key="item.value"
                        :label="item.label" :value="item.value" />
                    </el-select>
                  </td>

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
                      <div class="drop-zone" @click="triggerFileSelect('fileInputFB1')" @drop.prevent="onDropFB1"
                        @dragover.prevent>
                        <p>이미지를 드래그하거나 클릭해서 업로드하세요</p>
                        <div v-for="(img, index) in existingFB1" :key="'existing-' + index"
                          style="position: relative; display: inline-block; margin: 10px;">
                          <img :src="img.url" style="max-width:200px;" />

                          <button @click.stop="removeExistingImageFB1(index)"
                            style="position: absolute; top: 0; right: 0; background: red; color: white; border: none; cursor: pointer;">
                            ❌
                          </button>
                        </div>
                        <div v-for="(file, index) in imagesetFB1" :key="index"
                          style="position: relative; display: inline-block; margin: 10px;">
                          <img :src="getObjectURL(file)" alt="업로드된 이미지" style="max-width: 200px; max-height: 300px;" />
                          <button @click.stop="removeImageFB1(index)"
                            style="position: absolute; top: 0; right: 0; background: red; color: white; border: none; cursor: pointer;">
                            ❌
                          </button>
                        </div>
                        <input ref="fileInputFB1" type="file" accept="image/*" style="display:none"
                          @change="handleFilesChangeFB1" multiple />
                      </div>
                      <div style="width: 100%; border:1px solid black" contenteditable="true"
                        @input="e => formDataTemp.fb_direction = (e.target as HTMLElement).innerText"
                        @paste.prevent="handlePaste('FB1', $event)">
                        {{ formData.fb_direction }}
                      </div>
                    </div>
                  </td>
                  <!-- <td colspan="2" contenteditable="true" >

                  </td> -->



                  <td class="hcell" colspan="1">
                    Mục chú ý <br />
                    주의사항
                  </td>
                  <!-- <td colspan="3">
                    img
                  </td> -->
                  <td colspan="3">
                    <div style="display: flex;">
                      <div class="drop-zone" @click="triggerFileSelect('fileInputFB2')" @drop.prevent="onDropFB2"
                        @dragover.prevent>
                        <p>이미지를 드래그하거나 클릭해서 업로드하세요</p>
                        <div v-for="(img, index) in existingFB2" :key="'existing-' + index"
                          style="position: relative; display: inline-block; margin: 10px;">
                          <img :src="img.url" style="max-width:200px;" />

                          <button @click.stop="removeExistingImageFB2(index)"
                            style="position: absolute; top: 0; right: 0; background: red; color: white; border: none; cursor: pointer;">
                            ❌
                          </button>
                        </div>
                        <div v-for="(file, index) in imagesetFB2" :key="index"
                          style="position: relative; display: inline-block; margin: 10px;">
                          <img :src="getObjectURL(file)" alt="업로드된 이미지" style="max-width: 200px; max-height: 300px;" />
                          <button @click.stop="removeImageFB2(index)"
                            style="position: absolute; top: 0; right: 0; background: red; color: white; border: none; cursor: pointer;">
                            ❌
                          </button>
                        </div>
                        <input ref="fileInputFB2" type="file" accept="image/*" style="display:none"
                          @change="handleFilesChangeFB2" multiple />
                      </div>
                      <div style="width: 100%; border:1px solid black" contenteditable="true"
                        @input="e => formDataTemp.fb_note = (e.target as HTMLElement).innerText"
                        @paste.prevent="handlePaste('FB2', $event)">
                        {{ formData.fb_note }}
                      </div>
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
                    <div style="width: 100%; border:1px solid black" contenteditable="true"
                      @input="e => formDataTemp.fb_1_numbering = (e.target as HTMLElement).innerText"
                      @paste.prevent="handlePaste('FB3', $event)">
                      {{ formData.fb_1_numbering }}
                    </div>
                  </td>
                  <td colspan="1">
                    <div style="display: flex;">

                      <div class="drop-zone" @click="triggerFileSelect('fileInputFB3')" @drop.prevent="onDropFB3"
                        @dragover.prevent>
                        <p>이미지를 드래그하거나 클릭해서 업로드하세요</p>
                        <div v-for="(img, index) in existingFB3" :key="'existing-' + index"
                          style="position: relative; display: inline-block; margin: 10px;">
                          <img :src="img.url" style="max-width:200px;" />

                          <button @click.stop="removeExistingImageFB3(index)"
                            style="position: absolute; top: 0; right: 0; background: red; color: white; border: none; cursor: pointer;">
                            ❌
                          </button>
                        </div>
                        <div v-for="(file, index) in imagesetFB3" :key="index"
                          style="position: relative; display: inline-block; margin: 10px;">
                          <img :src="getObjectURL(file)" alt="업로드된 이미지" style="max-width: 200px; max-height: 300px;" />
                          <button @click.stop="removeImageFB3(index)"
                            style="position: absolute; top: 0; right: 0; background: red; color: white; border: none; cursor: pointer;">
                            ❌
                          </button>
                        </div>
                        <input ref="fileInputFB3" type="file" accept="image/*" style="display:none"
                          @change="handleFilesChangeFB3" multiple />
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
                      <div class="drop-zone" @click="triggerFileSelect('fileInputFB4')" @drop.prevent="onDropFB4"
                        @dragover.prevent>
                        <p>이미지를 드래그하거나 클릭해서 업로드하세요</p>
                        <div v-for="(img, index) in existingFB4" :key="'existing-' + index"
                          style="position: relative; display: inline-block; margin: 10px;">
                          <img :src="img.url" style="max-width:200px;" />

                          <button @click.stop="removeExistingImageFB4(index)"
                            style="position: absolute; top: 0; right: 0; background: red; color: white; border: none; cursor: pointer;">
                            ❌
                          </button>
                        </div>
                        <div v-for="(file, index) in imagesetFB4" :key="index"
                          style="position: relative; display: inline-block; margin: 10px;">
                          <img :src="getObjectURL(file)" alt="업로드된 이미지" style="max-width: 200px; max-height: 300px;" />
                          <button @click.stop="removeImageFB4(index)"
                            style="position: absolute; top: 0; right: 0; background: red; color: white; border: none; cursor: pointer;">
                            ❌
                          </button>
                        </div>
                        <input ref="fileInputFB4" type="file" accept="image/*" style="display:none"
                          @change="handleFilesChangeFB4" multiple />
                      </div>
                      <div style="width: 100%; border:1px solid black" contenteditable="true"
                        @input="e => formDataTemp.fb_2_spl = (e.target as HTMLElement).innerText"
                        @paste.prevent="handlePaste('FB4', $event)">
                        {{ formData.fb_2_spl }}
                      </div>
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
                    <div style="display: flex;" v-if="existingMK1.length === 0 && imagesetMK1.length === 0">
                      <div >
                        <div class="form-grid">
                          <div class="form-field">
                            <div class="field-label">사이즈</div>
                            <select v-model="size" class="toss-select">
                              <option value="">사이즈 선택</option>
                              <option v-for="s in sizeList" :key="s" :value="s">{{ s }}</option>
                            </select>
                          </div>

                          <div class="form-field">
                            <div class="field-label">타입</div>
                            <select v-model="type" class="toss-select">
                              <option value="">타입 선택</option>
                              <option v-for="t in typeList" :key="t" :value="t">{{ t }}</option>
                            </select>
                          </div>

                          <div class="form-field">
                            <div class="field-label">pkgName</div>
                            <select v-model="pkgName" class="toss-select">
                              <option value="">pkgName 선택</option>
                              <option v-for="t in pkgNameList" :key="t" :value="t">{{ t }}</option>
                            </select>
                          </div>
                          <button type="button" @click="searchMarking" class="search-button">마킹 연동</button>
                        </div>



                      </div>
                      <div style="display: flex;">
                        <div class="drop-zone" @click="triggerFileSelect('fileInputMK1')" @drop.prevent="onDropMK1"
                          @dragover.prevent>
                          <p>이미지를 드래그하거나 클릭해서 업로드하세요</p>
                          <div v-for="(img, index) in existingMK1" :key="'existing-' + index"
                            style="position: relative; display: inline-block; margin: 10px;">
                            <img :src="img.url" style="max-width:200px;" />

                            <button @click.stop="removeExistingImageMK1(index)"
                              style="position: absolute; top: 0; right: 0; background: red; color: white; border: none; cursor: pointer;">
                              ❌
                            </button>
                          </div>
                          <div v-for="(file, index) in imagesetMK1" :key="index"
                            style="position: relative; display: inline-block; margin: 10px;">
                            <img :src="getObjectURL(file)" alt="업로드된 이미지"
                              style="max-width: 200px; max-height: 300px;" />
                            <button @click.stop="removeImageMK1(index)"
                              style="position: absolute; top: 0; right: 0; background: red; color: white; border: none; cursor: pointer;">
                              ❌
                            </button>
                          </div>
                          <input ref="fileInputMK1" type="file" accept="image/*" style="display:none"
                            @change="handleFilesChangeMK1" multiple />
                        </div>
                   
                      </div>

                    </div>

                    <div>
                      <div v-for="(img, index) in existingMK1" :key="'existing-mk1-' + index"
                        style="position: relative; display: inline-block; margin: 10px;">
                        <img :src="img.url" alt="업로드된 이미지" style="max-width: 200px; max-height: 300px;" />
                        <button @click.stop="removeExistingImageMK1(index)"
                          style="position: absolute; top: 0; right: 0; background: red; color: white; border: none; cursor: pointer;">
                          ❌
                        </button>
                      </div>
                      <div v-for="(file, index) in imagesetMK1" :key="index"
                        style="position: relative; display: inline-block; margin: 10px;">
                        <img :src="getObjectURL(file)" alt="업로드된 이미지" style="max-width: 200px; max-height: 300px;" />
                        <button @click.stop="removeImageMK1(index)"
                          style="position: absolute; top: 0; right: 0; background: red; color: white; border: none; cursor: pointer;">
                          ❌
                        </button>
                      </div>
                    </div>
                  </td>
                  <td class="hcell" colspan="1">
                    Mục chú ý <br />
                    주의사항
                  </td>
                  <td colspan="3" @input="e => formDataTemp.mk_note = (e.target as HTMLElement).innerText">
                    <el-checkbox :label="'Marking WTC'" :true-label="'Marking WTC'" :false-label="''"
                      v-model="formData.mk_note">
                      Marking WTC
                    </el-checkbox>
                    <el-checkbox :label="'Marking WHC'" :true-label="'Marking WHC'" :false-label="''"
                      v-model="formData.mk_note">
                      Marking WHC
                    </el-checkbox>
                    <el-checkbox :label="'Marking VC'" :true-label="'Marking VC'" :false-label="''"
                      v-model="formData.mk_note">
                      Marking VC
                    </el-checkbox>
                  </td>
                </tr>

                <tr>
                  <td class="hcell" colspan="1">
                    P/D
                  </td>
                  <td class="hcell" colspan="1">
                    Dicing Line Size

                  </td>
                  <td colspan="2" style=" background-color: #f0f9ff;">
                    <el-select v-model="formData.pd_dicing_line_size" placeholder="선택" class="custom-select"
                      style=" height: 100%; ">
                      <el-option v-for="item in columnOptionsMap.pd_dicing_line_size.value" :key="item.value"
                        :label="item.label" :value="item.value" />
                    </el-select>
                  </td>

                  <td class="hcell" colspan="1">
                    Mục chú ý <br />
                    주의사항
                  </td>
                  <td colspan="3" contenteditable="true"
                    @input="e => formDataTemp.pd_note = (e.target as HTMLElement).innerText">
                    {{ formData.pd_note }}
                  </td>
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
                    <el-checkbox :label="'YES'" :true-label="'YES'" :false-label="''" v-model="formData.el_ir_test">
                      YES
                    </el-checkbox>
                    <el-checkbox :label="'NO'" :true-label="'NO'" :false-label="''" v-model="formData.el_ir_test">
                      NO
                    </el-checkbox>
                  </td>
                  <td class="hcell" colspan="1">
                    E/L JIG<br />
                    version
                  </td>
                  <td colspan="3" @input="e => formDataTemp.el_jig_vers = (e.target as HTMLElement).innerText">
                    <el-checkbox :label="'MP'" :true-label="'MP'" :false-label="''" v-model="formData.el_jig_vers">
                      MP
                    </el-checkbox>
                    <el-checkbox :label="'NEW'" :true-label="'NEW'" :false-label="''" v-model="formData.el_jig_vers">
                      NEW
                    </el-checkbox>
                  </td>
                </tr>
                <tr>

                  <td class="hcell" colspan="1">
                    Jig S_para 측정 여부
                  </td>

                  <td colspan="2" @input="e => formDataTemp.el_jig_spara = (e.target as HTMLElement).innerText">
                    <el-checkbox :label="'Y'" :true-label="'Y'" :false-label="''" v-model="formData.el_jig_spara">
                      Y
                    </el-checkbox>
                    <el-checkbox :label="'N'" :true-label="'N'" :false-label="''" v-model="formData.el_jig_spara">
                      N
                    </el-checkbox>
                  </td>
                  <td class="hcell" colspan="1">
                    EVB 전달 여부
                  </td>
                  <td colspan="3" contenteditable="true"
                    @input="e => formDataTemp.el_evb_flag = (e.target as HTMLElement).innerText">
                    {{ formData.el_evb_flag }}
                  </td>
                </tr>
                <tr>

                  <td class="hcell" colspan="1">
                    JIG 측정 수량 <br />
                    (Q'ty Jig S-para)
                  </td>
                  <td colspan="6" contenteditable="true"
                    @input="e => formDataTemp.el_qty = (e.target as HTMLElement).innerText">
                    {{ formData.el_qty }}
                  </td>

                </tr>
                <tr>
                  <td class="hcell" colspan="1">
                    Cách liên kết JIG<br />
                    연결방식
                  </td>
                  <td colspan="2" contenteditable="true"
                    @input="e => formDataTemp.el_link_method = (e.target as HTMLElement).innerText">
                    <div style="display: flex;">
                      <div class="drop-zone" @click="triggerFileSelect('fileInputJIG1')" @drop.prevent="onDropJIG1"
                        @dragover.prevent>
                        <p>이미지를 드래그하거나 클릭해서 업로드하세요</p>
                        <div v-for="(img, index) in existingJIG1" :key="'existing-' + index"
                          style="position: relative; display: inline-block; margin: 10px;">
                          <img :src="img.url" style="max-width:200px;" />

                          <button @click.stop="removeExistingImageJIG1(index)"
                            style="position: absolute; top: 0; right: 0; background: red; color: white; border: none; cursor: pointer;">
                            ❌
                          </button>
                        </div>
                        <div v-for="(file, index) in imagesetJIG1" :key="index"
                          style="position: relative; display: inline-block; margin: 10px;">
                          <img :src="getObjectURL(file)" alt="업로드된 이미지" style="max-width: 200px; max-height: 300px;" />
                          <button @click.stop="removeImageJIG1(index)"
                            style="position: absolute; top: 0; right: 0; background: red; color: white; border: none; cursor: pointer;">
                            ❌
                          </button>
                        </div>
                        <input ref="fileInputJIG1" type="file" accept="image/*" style="display:none"
                          @change="handelFilesChangeJIG1" multiple />
                      </div>
                      <div style="width: 100%; border:1px solid black" contenteditable="true"
                        @paste.prevent="handlePaste('JIG1', $event)">
                        <!-- {{ formData.el_EVB_setup_port }} -->
                      </div>

                    </div>
                  </td>
                  <td class="hcell" colspan="1">
                    EVB Setup Port
                  </td>
                  <td colspan="3">
                    <div style="display: flex;">
                      <div class="drop-zone" @click="triggerFileSelect('fileInputEV1')" @drop.prevent="onDropEV1"
                        @dragover.prevent>
                        <p>이미지를 드래그하거나 클릭해서 업로드하세요</p>
                        <div v-for="(img, index) in existingEV1" :key="'existing-' + index"
                          style="position: relative; display: inline-block; margin: 10px;">
                          <img :src="img.url" style="max-width:200px;" />

                          <button @click.stop="removeExistingImageEV1(index)"
                            style="position: absolute; top: 0; right: 0; background: red; color: white; border: none; cursor: pointer;">
                            ❌
                          </button>
                        </div>
                        <div v-for="(file, index) in imagesetEV1" :key="index"
                          style="position: relative; display: inline-block; margin: 10px;">
                          <img :src="getObjectURL(file)" alt="업로드된 이미지" style="max-width: 200px; max-height: 300px;" />
                          <button @click.stop="removeImageEV1(index)"
                            style="position: absolute; top: 0; right: 0; background: red; color: white; border: none; cursor: pointer;">
                            ❌
                          </button>
                        </div>
                        <input ref="fileInputEV1" type="file" accept="image/*" style="display:none"
                          @change="handleFilesChangeEV1" multiple />
                      </div>
                      <!-- 2026-12-09 수정: EVB Setup Port 글이 mk_marking 에 저장되던 문제 → el_EVB_setup_port 에 저장 -->
                      <div style="width: 100%; border:1px solid black" contenteditable="true"
                        @input="e => formDataTemp.el_EVB_setup_port = (e.target as HTMLElement).innerText"
                        @paste.prevent="handlePaste('EV1', $event)">
                        {{ formData.el_EVB_setup_port }}
                      </div>

                    </div>
                  </td>

                </tr>
                <tr>

                  <td class="hcell" colspan="1">
                    Packing Carrier Tape
                  </td>

                  <td colspan="2" style=" background-color: #f0f9ff;">
                    <el-select v-model="formData.el_carrier_tape" placeholder="선택" class="custom-select"
                      style=" height: 100%; ">
                      <el-option v-for="item in columnOptionsMap.el_carrier_tape.value" :key="item.value"
                        :label="item.label" :value="item.value" />
                    </el-select>
                  </td>
                  <td class="hcell" colspan="1">
                    Hướng packing <br />
                    포장 방향
                  </td>
                  <td colspan="3" @input="e => formDataTemp.pak_direction = (e.target as HTMLElement).innerText">
                    <el-checkbox :label="'default'" :true-label="'default'" :false-label="''"
                      v-model="formData.pak_direction">
                      표준 방향
                    </el-checkbox>
                    <el-checkbox :label="'QPX'" :true-label="'QPX'" :false-label="''" v-model="formData.pak_direction">
                      QPX 방향
                    </el-checkbox>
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
                    <el-checkbox :label="'Y'" :true-label="'Y'" :false-label="''" v-model="formData.analysis_fa_lcr">
                      Y
                    </el-checkbox>
                    <el-checkbox :label="'N'" :true-label="'N'" :false-label="''" v-model="formData.analysis_fa_lcr">
                      N
                    </el-checkbox>
                  </td>
                  <td class="hcell" colspan="1">
                    추가 분석 요청 사항
                  </td>
                  <td colspan="3" contenteditable="true"
                    @input="e => formDataTemp.analysis_fa_item = (e.target as HTMLElement).innerText">
                    {{ formData.analysis_fa_item }}
                  </td>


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
                    <el-checkbox-group v-model="dotincay" size="small">
                      <el-checkbox v-for="item in columnOptionsMap.reliability_items.value" :key="item.value"
                        :label="item.label" />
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
                      v-model="formData.others_cer_check">
                      YES
                    </el-checkbox>
                    <el-checkbox :label="'NO'" :true-label="'NO'" :false-label="''" v-model="formData.others_cer_check">
                      NO
                    </el-checkbox>
                  </td>
                </tr>
                <tr>
                  <td class="hcell" rowspan="3">
                    첨부파일
                  </td>
                  <td class="hcell" colspan="2">
                    DataSheet
                  </td>
                  <td colspan="6">
                    <div>
                      <div v-for="(file, index) in existingMWA1" :key="'existing-' + index"
                        style="position: relative; display: inline-block; margin: 10px;">
                        <span>{{ file.file_name }}</span>
                        <button @click.stop="removeExistingImageMWA1(index)"
                          style="position: absolute; top: 0; right: 0; background: red; color: white; border: none; cursor: pointer;">
                          ❌
                        </button>
                      </div>
                      <div v-for="(file, index) in filesetMWA1" :key="index"
                        style="position: relative; display: inline-block; margin: 10px;">
                        <span>{{ file.name }}</span>


                        <button @click.stop="removeImageMWA1(index)"
                          style="position: absolute; top: 0; right: 0; background: red; color: white; border: none; cursor: pointer;">
                          ❌
                        </button>
                      </div>
                      <div class="drop-zone" @click="triggerFileSelect('fileInputMWA1')" @drop.prevent="onDropMWA1"
                        @dragover.prevent>
                        <p>파일을 드래그하거나 클릭해서 업로드하세요</p>
                        <input ref="fileInputMWA1" type="file" style="display:none" @change="handleFilesChangeMWA1"
                          multiple />
                      </div>

                    </div>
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
            <div v-for="(file, index) in imagesetFB1" :key="index"
              style="position: relative; display: inline-block; margin: 10px;">
              <div>FB 조립방향 {{ index + 1 }}</div>
              <img :src="getObjectURL(file)" alt="업로드된 이미지" />
            </div>
            <div v-for="(file, index) in imagesetFB2" :key="index"
              style="position: relative; display: inline-block; margin: 10px;">
              <div>F/B주의사항 {{ index + 1 }}</div>
              <img :src="getObjectURL(file)" alt="업로드된 이미지" />
            </div>
            <div v-for="(file, index) in imagesetFB3" :key="index"
              style="position: relative; display: inline-block; margin: 10px;">
              <div>FB#1 NUMBERING {{ index + 1 }}</div>
              <img :src="getObjectURL(file)" alt="업로드된 이미지" />
            </div>
            <div v-for="(file, index) in imagesetFB4" :key="index"
              style="position: relative; display: inline-block; margin: 10px;">
              <div>FB#2 SPL {{ index + 1 }}</div>
              <img :src="getObjectURL(file)" alt="업로드된 이미지" />
            </div>
            <div v-for="(file, index) in imagesetMK1" :key="index"
              style="position: relative; display: inline-block; margin: 10px;">
              <div>M/K Marking{{ index + 1 }}</div>
              <img :src="getObjectURL(file)" alt="업로드된 이미지" />
            </div>

            <div style="width: 100%; margin-top: 30px;">
              <el-button type="primary" style="width: 100%;height: 100px; font-weight: bold; font-size: 34px;"
                @click="handleSubmitButtton">
                작성완료<el-icon class="el-icon--right">
                </el-icon>
              </el-button>
            </div>

          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 이전 차수 불러오기 (2026-12-09). 보라색(SAP·MES) 항목은 절대 불러오지 않음 -->
    <!-- WJC 사용자는 일본어 (utils/i18n.ts 의 isJapaneseUser, 2026-12-09 사용자 요청) -->
    <el-dialog v-model="loadDialogVisible" :title="L('이전 차수 의뢰서 불러오기', '前回の依頼書の読み込み')" width="860px" :close-on-click-modal="false">
      <p class="load-guide" v-if="isJa">
        <strong>{{ formData.default_modelName }}</strong> の前回の CSP 組立依頼書です。選択すると読み込む内容が下に表示されます。<br />
        <span class="load-warn">紫色の項目(SAP・MES の値)、Product Size、B/G Thickness、信頼性、CER 0-2 確認は読み込みません。</span><br />
        画像・添付ファイルは新しくアップロードしたものとして追加されます(既にある場合はその後ろに追加。不要なものは ❌ で削除してください)。<br />
        読み込んだ値は画面に入るだけです。[임시저장] または [작성완료] を押すと保存されます。
      </p>
      <p class="load-guide" v-else>
        <strong>{{ formData.default_modelName }}</strong> 의 이전 차수 CSP 조립의뢰서입니다. 하나를 고르면 불러올 내용이 아래에 보입니다.<br />
        <span class="load-warn">보라색 항목(SAP·MES 값), Product Size, B/G Thickness, 신뢰성, CER 0-2 확인은 불러오지 않습니다.</span><br />
        그림·첨부파일은 새로 올린 것처럼 추가됩니다(이미 올린 것이 있으면 그 뒤에 추가, 필요 없으면 ❌ 로 지우세요).<br />
        불러온 값은 화면에만 채워지며, [임시저장] 또는 [작성완료]를 눌러야 저장됩니다.
      </p>
      <el-table :data="loadCandidates" v-loading="loadListLoading" highlight-current-row border max-height="230"
        :empty-text="L('불러올 이전 차수 의뢰서가 없습니다', '読み込める前回の依頼書がありません')" @row-click="(row: any) => (loadSelected = row.default_modelName)">
        <el-table-column width="50" align="center">
          <template #default="scope">
            <el-radio v-model="loadSelected" :value="scope.row.default_modelName" :label="scope.row.default_modelName">
              <span />
            </el-radio>
          </template>
        </el-table-column>
        <el-table-column prop="default_modelName" :label="L('기종명', '機種名')" width="160" align="center" />
        <el-table-column prop="default_requireDate" :label="L('의뢰날짜', '依頼日')" width="120" align="center" />
        <el-table-column prop="default_requireName" :label="L('의뢰인', '依頼者')" align="center" />
        <el-table-column prop="form_status" :label="L('상태', '状態')" width="100" align="center" />
      </el-table>
      <template v-if="loadSelected">
        <div class="load-preview-title">{{ isJa ? `${loadSelected} から読み込む内容` : `${loadSelected} 에서 불러올 내용` }}</div>
        <table class="load-preview">
          <tbody>
            <tr v-for="p in loadPreview" :key="p.label">
              <th>{{ p.label }}</th>
              <td :class="{ 'load-empty': !p.value }">{{ p.value || L('(빈칸)', '(空欄)') }}</td>
            </tr>
            <tr v-if="loadFilesLoading">
              <th>{{ L('그림·첨부파일', '画像・添付ファイル') }}</th>
              <td class="load-empty">{{ L('불러오는 중…', '読み込み中…') }}</td>
            </tr>
            <template v-else>
              <tr v-for="g in loadFilePreview" :key="'f-' + g.cell">
                <th>{{ g.label }}</th>
                <td>{{ g.names.join('\n') }}</td>
              </tr>
              <tr v-if="!loadFilePreview.length">
                <th>{{ L('그림·첨부파일', '画像・添付ファイル') }}</th>
                <td class="load-empty">{{ L('(없음)', '(なし)') }}</td>
              </tr>
            </template>
          </tbody>
        </table>
      </template>
      <template #footer>
        <el-button @click="loadDialogVisible = false">{{ L('취소', 'キャンセル') }}</el-button>
        <el-button type="primary" :disabled="!loadSelected || loadFilesLoading" :loading="loadApplying" @click="applyLoad">{{ L('불러오기', '読み込む') }}</el-button>
      </template>
    </el-dialog>
  </el-form>


  <!-- </div> -->
</template>

<script lang="ts" setup>
import { ref, onMounted, watch, computed, reactive, Ref, nextTick } from "vue";
import axios from "axios";
import { ElMessage, ElMessageBox } from "element-plus";
import { parseRevision, isDvProductName } from "../../../utils/Fab/fab-revision-utils";
import { isJapaneseUser } from "../../../utils/i18n";

// WJC 소속 사용자는 경고·안내 문구를 일본어로 (2026-12-09 사용자 요청). 원어민 검수 전
const isJa = isJapaneseUser();
const L = (ko: string, ja: string) => (isJa ? ja : ko);
import {
  sendApplicationData2,
  downloadSolderApplicationXlsx,
  loadApplicationData,
  getMeasurementLabel,
  updateStatusByUuid,
  updateMeasurement,
} from "./CspRequest";
import { useRoute } from "vue-router";
import inputText from "../../Common/InputText.vue";
import type {
  ApplicationData,
} from "../../../interface/cspRequestFormInterface";
import { handleGetDataByModelCode, dataValidation, handleSubmitForm, getColumnData, handleSubmitTempForm, getLotNo, getServerErrorMessage } from '../../../utils/cspRequestFormUtill'

import { cspRequestRules } from "./CspRequestRules";
import { convertKeysToCamelCase } from "../../../utils/key-converter";
import { el } from "element-plus/es/locales.mjs";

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


const formDataTemp = reactive<ApplicationData>({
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


  system_mes_auwire: '',
  pkg_dmc: '',
  analysis_fa_lcr: '',

  epoxy_model: '',
  epoxy_thickness: '',

  bb_ballsize: '',

  bg_thickness: '',
  bg_afterthickness: '',

  dc_meterial: '',
  dc_thickness: '',
  dc_blade_thickness: '',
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
const loading = ref(true);
const application = ref<ApplicationData>();

const modelCell = ref<HTMLElement | null>(null);
const username = ref('');
const today = ref('');
const todayDate = new Date();

const fileInputFB1 = ref<HTMLInputElement | null>(null);
const fileInputFB2 = ref<HTMLInputElement | null>(null);
const fileInputFB3 = ref<HTMLInputElement | null>(null);
const fileInputFB4 = ref<HTMLInputElement | null>(null);
const fileInputMK1 = ref<HTMLInputElement | null>(null);
const fileInputEV1 = ref<HTMLInputElement | null>(null);
const fileInputSS1 = ref<HTMLInputElement | null>(null);
const fileInputMWA1 = ref<HTMLInputElement | null>(null);
const fileInputPMAP1 = ref<HTMLInputElement | null>(null);
const fileInputWMAP1 = ref<HTMLInputElement | null>(null);
const fileInputPAK1 = ref<HTMLInputElement | null>(null);
const fileInputJIG1 = ref<HTMLInputElement | null>(null);
const boxMap = ref(new Map());

const existingFB1 = ref<{ url: string; file_index: string; cell_name: string }[]>([]);
const existingFB2 = ref<{ url: string; file_index: string; cell_name: string }[]>([]);
const existingFB3 = ref<{ url: string; file_index: string; cell_name: string }[]>([]);
const existingFB4 = ref<{ url: string; file_index: string; cell_name: string }[]>([]);
const existingMK1 = ref<{ url: string; file_index: string; cell_name: string }[]>([]);
const existingEV1 = ref<{ url: string; file_index: string; cell_name: string }[]>([]);
const existingSS1 = ref<{ url: string; file_index: string; cell_name: string }[]>([]);
const existingMWA1 = ref<{ url: string; file_index: string; cell_name: string }[]>([]);
const existingPMAP1 = ref<{ url: string; file_index: string; cell_name: string }[]>([]);
const existingWMAP1 = ref<{ url: string; file_index: string; cell_name: string }[]>([]);
const existingPAK1 = ref<{ url: string; file_index: string; cell_name: string }[]>([]);
const existingJIG1 = ref<{ url: string; file_index: string; cell_name: string }[]>([]);


const deleteImage = ref<{ url: string; file_index: string; cell_name: string }[]>([]);

const imagesetFB1 = ref<File[]>([]);
const imagesetFB2 = ref<File[]>([]);
const imagesetFB3 = ref<File[]>([]);
const imagesetFB4 = ref<File[]>([]);
const imagesetMK1 = ref<File[]>([]);
const imagesetEV1 = ref<File[]>([]);
const filesetSS1 = ref<File[]>([]);
const filesetMWA1 = ref<File[]>([]);
const filesetPMAP1 = ref<File[]>([]);
const filesetWMAP1 = ref<File[]>([]);
const imagesetPAK1 = ref<File[]>([]);
const imagesetJIG1 = ref<File[]>([]);


const selectedLots = ref<string[]>([]);
const lotsData = ref<string[]>([]);
const dotincay = ref<string[]>([])
const txData = ref<Record<string, string>>({});
const size = ref("");
const type = ref("");
const pkgName = ref("");
const sizeList = ref<string[]>([]);
const typeList = ref<string[]>([]);
const pkgNameList = ref<string[]>([]);
const fileCodeList = ref<{ fsize: string; fpkg: string }[]>([]);
const modelList = ref<string[]>([]);
const filteredModels = ref<string[]>([]);
const ismanager = ref(false);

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
  reliability_items: ref([]),
  el_carrier_tape: ref([]),
}

const imageUrl = ref<string | null>(null);

function handleFilesChangeFB1(e: Event) {
  onFilesChange(e, imagesetFB1);
}
function handleFilesChangeFB2(e: Event) {
  onFilesChange(e, imagesetFB2);
}
function handleFilesChangeFB3(e: Event) {
  onFilesChange(e, imagesetFB3);
}

function handleFilesChangeFB4(e: Event) {
  onFilesChange(e, imagesetFB4);
}

function handleFilesChangeMK1(e: Event) {
  onFilesChange(e, imagesetMK1);
}
function handleFilesChangeEV1(e: Event) {
  onFilesChange(e, imagesetEV1);
}
function handleFilesChangeSS1(e: Event) {
  onFilesChange(e, filesetSS1);
}
function handleFilesChangeMWA1(e: Event) {
  onFilesChange(e, filesetMWA1);
}
function handleFilesChangePMAP1(e: Event) {
  onFilesChange(e, filesetPMAP1);
}
function handleFilesChangeWMAP1(e: Event) {
  onFilesChange(e, filesetWMAP1);
}
function handleFilesChangePAK1(e: Event) {
  onFilesChange(e, imagesetPAK1);
}

function handelFilesChangeJIG1(e: Event) {
  onFilesChange(e, imagesetJIG1)
}


function removeImageFB1(index: number) {
  imagesetFB1.value.splice(index, 1);
}
function removeImageFB2(index: number) {
  imagesetFB2.value.splice(index, 1);
} function removeImageFB3(index: number) {
  imagesetFB3.value.splice(index, 1);
} function removeImageFB4(index: number) {
  imagesetFB4.value.splice(index, 1);
} function removeImageMK1(index: number) {
  imagesetMK1.value.splice(index, 1);
} function removeImageEV1(index: number) {
  imagesetEV1.value.splice(index, 1);
} function removeImageSS1(index: number) {
  filesetSS1.value.splice(index, 1);
} function removeImageMWA1(index: number) {
  filesetMWA1.value.splice(index, 1);
} function removeImagePMAP1(index: number) {
  filesetPMAP1.value.splice(index, 1);
} function removeImageWMAP1(index: number) {
  filesetWMAP1.value.splice(index, 1);
} function removeImagePAK1(index: number) {
  imagesetPAK1.value.splice(index, 1);
} function removeImageJIG1(index: number) {
  imagesetJIG1.value.splice(index, 1);
}


function removeExistingImageFB1(index: number) {
  const target = existingFB1.value[index];
  if (target) {
    deleteImage.value.push(target);
    existingFB1.value.splice(index, 1);
  }
}
function removeExistingImageFB2(index: number) {
  const target = existingFB2.value[index];
  if (target) {
    deleteImage.value.push(target);
    existingFB2.value.splice(index, 1);
  }
}
function removeExistingImageFB3(index: number) {
  const target = existingFB3.value[index];
  if (target) {
    deleteImage.value.push(target);
    existingFB3.value.splice(index, 1);
  }
}
function removeExistingImageFB4(index: number) {
  const target = existingFB4.value[index];
  if (target) {
    deleteImage.value.push(target);
    existingFB4.value.splice(index, 1);
  }
}
function removeExistingImageMK1(index: number) {
  const target = existingMK1.value[index];
  if (target) {
    deleteImage.value.push(target);
    existingMK1.value.splice(index, 1);
  }
}
function removeExistingImageEV1(index: number) {
  const target = existingEV1.value[index];
  if (target) {
    deleteImage.value.push(target);
    existingEV1.value.splice(index, 1);
  }
}
function removeExistingImageSS1(index: number) {
  const target = existingSS1.value[index];
  if (target) {
    deleteImage.value.push(target);
    existingSS1.value.splice(index, 1);
  }
}
function removeExistingImageMWA1(index: number) {
  const target = existingMWA1.value[index];
  console.log("target", target)
  if (target) {
    deleteImage.value.push(target);
    existingMWA1.value.splice(index, 1);
  }
}
function removeExistingImagePMAP1(index: number) {
  const target = existingPMAP1.value[index];
  if (target) {
    deleteImage.value.push(target);
    existingPMAP1.value.splice(index, 1);
  }
}

function removeExistingImageWMAP1(index: number) {
  const target = existingWMAP1.value[index];
  if (target) {
    deleteImage.value.push(target);
    existingWMAP1.value.splice(index, 1);
  }
}

function removeExistingImagePAK1(index: number) {
  const target = existingPAK1.value[index];
  if (target) {
    deleteImage.value.push(target);
    existingPAK1.value.splice(index, 1);
  }
}
function removeExistingImageJIG1(index: number) {
  const target = existingJIG1.value[index];
  if (target) {
    deleteImage.value.push(target);
    existingJIG1.value.splice(index, 1);
  }

}
function getObjectURL(file: File): string {
  return URL.createObjectURL(file)
}


// 파일 선택창 열기
function triggerFileSelect(target: 'fileInputFB1' | 'fileInputFB2' | 'fileInputFB3' | 'fileInputFB4' | 'fileInputMK1' | 'fileInputEV1' | 'fileInputSS1'
  | 'fileInputMWA1' | 'fileInputPMAP1' | 'fileInputWMAP1' | 'fileInputPAK1' | 'fileInputJIG1') {
  if (target === 'fileInputFB1') fileInputFB1.value?.click();
  if (target === 'fileInputFB2') fileInputFB2.value?.click();
  if (target === 'fileInputFB3') fileInputFB3.value?.click();
  if (target === 'fileInputFB4') fileInputFB4.value?.click();
  if (target === 'fileInputMK1') fileInputMK1.value?.click();
  if (target === 'fileInputEV1') fileInputEV1.value?.click();
  if (target === 'fileInputSS1') fileInputSS1.value?.click();
  if (target === 'fileInputMWA1') fileInputMWA1.value?.click();
  if (target === 'fileInputPMAP1') fileInputPMAP1.value?.click();
  if (target === 'fileInputWMAP1') fileInputWMAP1.value?.click();
  if (target === 'fileInputPAK1') fileInputPAK1.value?.click();
  if (target === 'fileInputJIG1') fileInputJIG1.value?.click();
}

function onFilesChange(event: Event, imageset: Ref<File[]>) {
  const target = event.target as HTMLInputElement;
  const files = target.files;

  if (!imageset) {
    console.error('imageset이 undefined입니다!');
    return;
  }

  if (files) {
    for (const file of Array.from(files)) {
      if (file.type.startsWith('image/')) {
        imageset.value.push(file); // 🔥 여기서 진짜 파일을 저장해야 함
      }
      else {
        imageset.value.push(file);
      }
    }
  } else {
    for (const file of Array.from(files)) {
      imageset.value.push(file); // 🔥 여기서 진짜 파일을 저장해야 함

    }
  }
}


// SiN Open Size 필수 (2026-12-09 사용자 요청): 비어 있으면 빨간색 표시, [작성완료] 불가
const isSinEmpty = computed(() => !String(formDataTemp.wafer_sin ?? "").trim());
/** 비어 있으면 팝업을 띄우고 true (저장 중단). 사용자 결정: 작성완료·임시저장 모두 막음 */
function alertSinEmpty(action: string): boolean {
  if (!isSinEmpty.value) return false;
  ElMessageBox.alert(
    L(`<b>SiN Open Size(개구부)</b> 는 필수 항목입니다.<br/>빨간색 칸에 입력한 뒤 [${action}]을(를) 눌러 주세요.`,
      `<b>SiN Open Size(開口部)</b> は必須項目です。<br/>赤色の欄に入力してから [${action}] を押してください。`),
    L("필수 항목 미입력", "必須項目が未入力です"),
    { type: "error", dangerouslyUseHTMLString: true, confirmButtonText: L("확인", "OK") }
  );
  return true;
}

// 2026-12-26: 저장이 끝나면 보낸 그림을 '새로 올릴 목록'에서 빼고 서버에 저장된 목록으로 바꿈.
// (이전에는 목록에 남아 있어서 다시 저장할 때마다 같은 그림이 쌓였음)
let isSavingForm = false;
async function saveFormOnce() {
  if (isSavingForm) return; // 저장 중에 또 누른 경우
  isSavingForm = true;
  try {
    const pendingLists: any[] = [imagesetFB1, imagesetFB2, imagesetFB3, imagesetFB4, imagesetMK1, imagesetEV1,
      filesetSS1, filesetMWA1, filesetPMAP1, filesetWMAP1, imagesetJIG1];
    const sentFiles = new Set(pendingLists.flatMap(list => [...list.value]));
    const sentDeletes = new Set<any>(deleteImage.value);

    await handleSubmitTempForm(formData, imagesetFB1.value, imagesetFB2.value, imagesetFB3.value, imagesetFB4.value, imagesetMK1.value, imagesetEV1.value,
      filesetSS1.value, filesetMWA1.value, filesetPMAP1.value, filesetWMAP1.value, imagesetPAK1.value, imagesetJIG1.value, deleteImage.value);

    try {
      const saved = await handleGetDataByModelCode(formData.default_modelName);
      if (!Array.isArray(saved?.image_List)) return;
      pendingLists.forEach(list => { list.value = list.value.filter((f: File) => !sentFiles.has(f)); });
      deleteImage.value = deleteImage.value.filter(item => !sentDeletes.has(item));

      // 저장하는 사이에 지운 그림은 다시 나타나지 않게 함
      const isDeleted = (item: any) => deleteImage.value.some(
        d => d.cell_name === item.cell_name && String(d.file_index) === String(item.file_index));
      const existingLists: [any, string[]][] = [
        [existingFB1, ['FB1']], [existingFB2, ['FB2']], [existingFB3, ['FB3']], [existingFB4, ['FB4']],
        [existingMK1, ['MK1']], [existingEV1, ['EV1']], [existingMWA1, ['WMA1', 'MWA1']], [existingSS1, ['SS1']],
        [existingJIG1, ['JIG1']], [existingPMAP1, ['PMAP1']], [existingWMAP1, ['WMAP1']],
      ];
      existingLists.forEach(([list, cells]) => {
        list.value = saved.image_List.filter((item: any) => cells.includes(item.cell_name) && !isDeleted(item));
      });
    } catch (err) {
      // 저장은 이미 됐음. 목록을 못 바꿔도 같은 그림은 서버가 한 번만 저장함
      console.error("image list refresh failed", err);
    }
  } finally {
    isSavingForm = false;
  }
}

function handleSubmitButtton() {
  if (formData.default_modelName === '') {
    alert('저장할 기종명이 존재하지 않습니다.')
    return;
  }
  if (alertSinEmpty("작성완료")) return;
  mappingTemp()
  console.log("saving..")
  formData.form_status = "완료"
  saveFormOnce();
}

function handleTempSave() {
  if (formData.default_modelName === '') {
    alert('저장할 기종명이 존재하지 않습니다.')
    return;
  }
  if (alertSinEmpty("임시저장")) return;

  mappingTemp()
  console.log("saving..")

  formData.form_status = "임시저장"
  console.log(formData)
  saveFormOnce();
}

function mappingTemp() {
  formData.default_requireAmount = formDataTemp.default_requireAmount
  formData.default_pkgRequirement = formDataTemp.default_pkgRequirement
  formData.wafer_mark = formDataTemp.wafer_mark
  formData.wafer_lot_no = formDataTemp.wafer_lot_no
  formData.box_id = formDataTemp.box_id
  formData.pkg_size = formDataTemp.pkg_size
  formData.pkg_note = formDataTemp.pkg_note
  formData.fb_2_spl = formDataTemp.fb_2_spl
  formData.fb_1_numbering = formDataTemp.fb_1_numbering
  formData.fb_direction = formDataTemp.fb_direction
  formData.fb_note = formDataTemp.fb_note
  formData.mk_marking = formDataTemp.mk_marking
  // formData.mk_note = formDataTemp.mk_note
  formData.pd_note = formDataTemp.pd_note
  formData.el_link_method = formDataTemp.el_link_method
  formData.el_EVB_setup_port = formDataTemp.el_EVB_setup_port
  formData.analysis_fa_item = formDataTemp.analysis_fa_item
  formData.reliability_item = formDataTemp.reliability_item
  formData.dc_blade_thickness = formDataTemp.dc_blade_thickness
  // formData.el_carrier_tape = formDataTemp.el_carrier_tape
  // formData.bump_map = formDataTemp.bump_map
  formData.wafer_sin = formDataTemp.wafer_sin
  formData.wafer_angle = formDataTemp.wafer_angle
  // formData.el_ir_test = formDataTemp.el_ir_test
  // formData.el_jig_vers = formDataTemp.el_jig_vers
  // formData.el_jig_spara = formDataTemp.el_jig_spara
  formData.el_evb_flag = formDataTemp.el_evb_flag
  formData.el_qty = formDataTemp.el_qty

}


function onDropFB1(event: DragEvent) {
  const files = event.dataTransfer?.files;
  if (!files) return;

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    if (file.type.startsWith("image/")) {

      imagesetFB1.value.push(file);

    } else {
      alert("이미지 파일만 업로드할 수 있습니다.");
    }
  }
}

function onDropFB2(event: DragEvent) {
  const files = event.dataTransfer?.files;
  if (!files) return;

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    if (file.type.startsWith("image/")) {
      imagesetFB2.value.push(file);

    } else {
      alert("이미지 파일만 업로드할 수 있습니다.");
    }
  }
}
function onDropFB3(event: DragEvent) {
  const files = event.dataTransfer?.files;
  if (!files) return;

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    if (file.type.startsWith("image/")) {
      imagesetFB3.value.push(file);
    } else {
      alert("이미지 파일만 업로드할 수 있습니다.");
    }
  }
}
function onDropFB4(event: DragEvent) {
  const files = event.dataTransfer?.files;
  if (!files) return;

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    if (file.type.startsWith("image/")) {
      imagesetFB4.value.push(file);
    } else {
      alert("이미지 파일만 업로드할 수 있습니다.");
    }
  }
}
function onDropMK1(event: DragEvent) {
  const files = event.dataTransfer?.files;
  if (!files) return;

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    if (file.type.startsWith("image/")) {
      imagesetMK1.value.push(file);
    } else {
      alert("이미지 파일만 업로드할 수 있습니다.");
    }
  }
}

function onDropEV1(event: DragEvent) {
  const files = event.dataTransfer?.files;
  if (!files) return;

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    if (file.type.startsWith("image/")) {
      imagesetEV1.value.push(file);
    } else {
      alert("이미지 파일만 업로드할 수 있습니다.");
    }
  }
}

function onDropSS1(event: DragEvent) {
  const files = event.dataTransfer?.files;
  if (!files) return;

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    filesetSS1.value.push(file);
  }
}

function onDropMWA1(event: DragEvent) {
  const files = event.dataTransfer?.files;
  if (!files) return;

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    filesetMWA1.value.push(file);
  }
}

function onDropPMAP1(event: DragEvent) {
  const files = event.dataTransfer?.files;
  if (!files) return;

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    filesetPMAP1.value.push(file);
  }
}
function onDropWMAP1(event: DragEvent) {
  const files = event.dataTransfer?.files;
  if (!files) return;

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    filesetWMAP1.value.push(file);
  }
}

function onDropPAK1(event: DragEvent) {
  const files = event.dataTransfer?.files;
  if (!files) return;

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    imagesetPAK1.value.push(file);
  }
}

function onDropJIG1(event: DragEvent) {
  const files = event.dataTransfer?.files;
  if (!files) return;

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    imagesetJIG1.value.push(file);
  }
}


onMounted(async () => {
  const product_name = route.params.productName as string
  await handleEnter(product_name)

  const columnlist = await getColumnData();
  const [mkFilters, mkModels, mkFileCode] = await Promise.all([
    axios.get("/csp/getMkFilters"),
    axios.get("/csp/getMkModels"),
    axios.get("/csp/getMkFileCode"),
  ]);
  const empId = localStorage.getItem("id");
  if (empId === "admin") {
    ismanager.value = true;
  }
  fileCodeList.value = mkFileCode.data;
  const grouped = mkFilters.data.reduce((acc: Record<string, string[]>, cur: { ftype: string; fvalue: string }) => {
    if (!acc[cur.ftype]) acc[cur.ftype] = [];
    acc[cur.ftype].push(cur.fvalue);
    return acc;
  }, {});
  sizeList.value = grouped.size || [];
  typeList.value = grouped.type || [];
  pkgNameList.value = grouped.pkgName || [];
  modelList.value = mkModels.data.map((v: { model_code: string }) => v.model_code);
  filteredModels.value = modelList.value;

  application.value = props.applicationData;
  username.value = localStorage.getItem('ms_username') || 'Guest';

  // 날짜 포맷 YYYY-MM-DD
  const year = todayDate.getFullYear();
  const month = String(todayDate.getMonth() + 1).padStart(2, '0');
  const date = String(todayDate.getDate()).padStart(2, '0');

  today.value = `${year}-${month}-${date}`;

  loading.value = false;
  // formData.default_requireName = username.value;
  // 2026-12-09 수정: 처음 의뢰한 날짜 유지. 저장된 날짜가 없을 때(새 의뢰서)만 오늘 날짜
  if (!formData.default_requireDate) {
    formData.default_requireDate = today.value;
  }
  console.log("del", formData)

  // Product Size 를 SAP·MES 에서 못 가져왔으면 시트당 수량으로 추정 → 팝업으로 확인 (2026-12-09)
  // (화면이 다 그려진 뒤에 팝업을 띄우려고 기다리지 않고 따로 실행)
  setTimeout(() => { suggestProductSize(); }, 0);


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
});


async function handleEnter(value) {
  // const value = modelCell.value?.innerText.trim() || "";
  // const username = ref(localStorage.getItem('ms_username'));
  const req = await handleGetDataByModelCode(value);
  console.log("req", req);
  const lotids = await getLotNo(value);
  // if (lotids && lotids.length > 0) {
  //   const [left, right] = lotids[0].split(';;');
  //   // lotsData
  //   lotsData.value = [left]; 
  //   console.log(right)
  //   // txData lot no : boxid 출하날짜
  //   txData.value = {
  //     [left]: right
  //   };
  // }
  // if (req.default_modelName === 'false') {
  //   alert(value + " NOT FOUND");
  //   return;
  // }
  console.log(req)
  const lotdata = [];
  const lotMap = new Map();

  if (lotids?.length) {
    for (const lot of lotids) {
      const [left, right] = lot.split(';;');
      if (!left) continue;

      const [lotId, waferId, state] = left.split('/');
      lotMap.set(left, right);
      lotdata.push(left);
    }
  }
  lotsData.value = lotdata
  boxMap.value = lotMap;

  // 여기서 필요한 처리 수행 (예: 저장, API 호출 등) 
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


  // lot id 로 Wafer lot selectlot에넣ㄱ시
  if (req.wafer_lot_no) {
    selectedLots.value = req.wafer_lot_no.split(",").filter(item => item.trim() !== '');
  }

  formData.wafer_mark = req.wafer_mark;
  formData.wafer_lot_no = req.wafer_lot_no;
  formData.box_id = req.box_id
  formData.wafer_chip_qty = req.wafer_chip_qty;

  formData.pkg_size = req.pkg_size;
  formData.pkg_erp_code = req.pkg_erp_code;
  formData.pkg_meterial = req.pkg_meterial;
  formData.pkg_note = req.pkg_note;
  formData.dc_thickness = req.dc_thickness;

  formData.epoxy_model = req.epoxy_model;
  formData.epoxy_thickness = req.epoxy_thickness;
  formData.dc_blade_thickness = req.dc_blade_thickness;

  formData.bb_ballsize = req.bb_ballsize;

  formData.bg_thickness = req.bg_thickness;
  formData.bg_afterthickness = req.bg_afterthickness;
  formData.dc_meterial = req.dc_meterial;
  formData.mk_note = req.mk_note;
  formData.bump_map = req.bump_map
  formData.pak_direction = req.pak_direction
  formData.el_carrier_tape = req.el_carrier_tape
  formData.pd_dicing_line_size = req.pd_dicing_line_size;
  formData.pd_note = req.pd_note;
  formData.el_link_method = req.el_link_method;
  formData.el_EVB_setup_port = req.el_EVB_setup_port;
  formData.analysis_fa_item = req.analysis_fa_item;
  if (req.reliability_item) {
    dotincay.value = req.reliability_item.split(",");
  }
  formData.reliability_item = req.reliability_item;
  formData.others_cer_check = req.others_cer_check;
  formData.fb_2_spl = req.fb_2_spl;
  formData.fb_direction = req.fb_direction;
  formData.fb_note = req.fb_note;
  formData.fb_1_numbering = req.fb_1_numbering;
  formData.mk_marking = req.mk_marking;

  formData.default_modelName = req.default_modelName
  formData.default_purpose = req.default_purpose
  formData.default_requireName = req.default_requireName

  formData.wafer_lot_no = req.wafer_lot_no
  formData.box_id = req.box_id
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

  formData.wafer_sin = req.wafer_sin
  formData.wafer_angle = req.wafer_angle
  formData.el_ir_test = req.el_ir_test
  formData.el_jig_vers = req.el_jig_vers
  formData.el_jig_spara = req.el_jig_spara
  formData.el_evb_flag = req.el_evb_flag
  formData.el_qty = req.el_qty

  formData.system_mes_auwire = req.system_mes_auwire
  formData.pkg_dmc = req.pkg_dmc
  formData.analysis_fa_lcr = req.analysis_fa_lcr

  formDataTemp.default_requireAmount = formData.default_requireAmount
  formDataTemp.default_pkgRequirement = formData.default_pkgRequirement
  formDataTemp.wafer_mark = formData.wafer_mark
  formDataTemp.pkg_size = formData.pkg_size
  formDataTemp.pkg_note = formData.pkg_note
  formDataTemp.fb_2_spl = formData.fb_2_spl
  formDataTemp.mk_note = formData.mk_note
  formDataTemp.bump_map = formData.bump_map
  formDataTemp.pak_direction = formData.pak_direction
  formDataTemp.el_carrier_tape = formData.el_carrier_tape
  formDataTemp.pd_note = formData.pd_note
  formDataTemp.el_link_method = formData.el_link_method
  formDataTemp.el_EVB_setup_port = formData.el_EVB_setup_port
  formDataTemp.analysis_fa_item = formData.analysis_fa_item
  formDataTemp.fb_direction = formData.fb_direction
  formDataTemp.fb_note = formData.fb_note
  formDataTemp.fb_1_numbering = formData.fb_1_numbering
  formDataTemp.mk_marking = formData.mk_marking
  formDataTemp.wafer_send_quantity = req.wafer_send_quantity
  formDataTemp.dc_thickness = req.dc_thickness
  formDataTemp.dc_blade_thickness = req.dc_blade_thickness
  formDataTemp.wafer_sin = req.wafer_sin
  formDataTemp.wafer_angle = req.wafer_angle
  formDataTemp.el_ir_test = req.el_ir_test
  formDataTemp.el_jig_vers = req.el_jig_vers
  formDataTemp.el_jig_spara = req.el_jig_spara
  formDataTemp.el_evb_flag = req.el_evb_flag
  formDataTemp.el_qty = req.el_qty

  formDataTemp.system_mes_auwire = req.system_mes_auwire
  formDataTemp.pkg_dmc = req.pkg_dmc
  formDataTemp.analysis_fa_lcr = req.analysis_fa_lcr

  console.log("reqse", req.image_List)
  // image seting
  if (req.image_List && req.image_List.length > 0) {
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
      } else if (item.cell_name === 'WMA1' || item.cell_name === 'MWA1') {
        // 2026-12-09 수정: DataSheet 는 서버에 'WMA1' 로 저장됨 ('MWA1' 만 찾아서 다시 열면 안 보였음)
        existingMWA1.value.push(item);
      } else if (item.cell_name === 'SS1') {
        // 2026-12-09 수정: PKG 첨부파일, JIG 연결방식 그림도 다시 열 때 보이도록
        existingSS1.value.push(item);
      } else if (item.cell_name === 'JIG1') {
        existingJIG1.value.push(item);
      } else if (item.cell_name === 'PMAP1') {
        existingPMAP1.value.push(item);
      } else if (item.cell_name === 'WMAP1') {
        existingWMAP1.value.push(item);
      }
    });
  }

  // Object.assign(resultReq, req[0])
  // console.log(req[0]);
  // formData.system_erp_wafer = req[0].fbasecode
  // formData.system_erp_pkg = req[0].fpkgcode
  // formData.system_erp_epoxy = req[0].fepoxycode

  // formData.system_mes_wafer = req[0].fmname
  // formData.system_mes_pkg = req[0].fpkgpartnumber
  // formData.system_mes_epoxy = req[0].fepoxymodel


  // formData.wafer_chip_size = req[0].fchipsize
  // formData.wafer_thickness = req[0].fwcop + req[0].fwthickness
  // formData.wafer_pad_type = "-"
  // formData.wafer_chip_qty = req[0].fbasechipea
  // formData.wafer_mes_code = req[0].fbasecode
  // formData.wafer_mark = req[0].fassyname
  // formData.wafer_chip_qty = req[0].fchipsize + "*" + req[0].fcnt
  // formData.pkg_size = ''
  // formData.pkg_erp_code = req[0].fpkgcode
  // formData.bb_ballsize = ''
}

const searchMarking = async () => {
  console.log("searchMarking", formData.default_modelName, size.value, type.value, pkgName.value);
  // const modelName = formData.default_modelName.trim().slice(1, -4);
  const params = { modelName: formData.default_modelName, size: size.value, type: type.value, pkgName: pkgName.value };

  try {
    const response = await axios.post("/csp/createMarkingAdd", params);
    console.log("response", response.data);

    const item = {
      cell_name: 'MK1',
      url: response.data,
      file_index: '0'
    }

    existingMK1.value.push(item);
  } catch (err) {
    console.error(err);
    // 2026-12-26: 마킹 코드가 없는 기종 등 실패 이유를 알려 줌 (이전에는 아무 표시가 없었음)
    alert(await getServerErrorMessage(err, L('마킹을 만들지 못했습니다.', 'マーキングを作成できませんでした。')));
    throw err;
  }

};

const handlePaste = (state: string, e: ClipboardEvent) => {
  // 1. 클립보드 아이템들을 가져옵니다.
  // console.log(e)
  // return
  const items = e.clipboardData.items;
  let isImageFound = false;
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (item.kind === 'file' && item.type.startsWith('image/')) {
      isImageFound = true; // 이미지를 찾았음!
      const file = item.getAsFile();
      if (state === 'FB1') {
        imagesetFB1.value.push(file);
        return
      }
      if (state === 'FB2') {
        imagesetFB2.value.push(file);
        return
      }
      if (state === 'FB3') {
        imagesetFB3.value.push(file);
        return
      }
      if (state === 'FB4') {
        imagesetFB4.value.push(file);
        return
      }
      if (state === 'MK1') {
        imagesetMK1.value.push(file);
        return
      }
      if (state === 'EV1') {
        imagesetEV1.value.push(file);
        return
      }

      // const reader = new FileReader();
      // reader.onload = (event) => {
      //   const imageUrl = event.target.result;
      //   const imgTag = `<img src="${imageUrl}" style="max-width: 100%;">`;
      //   document.execCommand('insertHTML', false, imgTag);
      // };
      // reader.readAsDataURL(file);
      break;
    }
  }

  // 6. 만약 순회 후에도 이미지를 찾지 못했다면, 기존의 텍스트 처리 로직을 실행합니다.
  if (!isImageFound) {
    const text = e.clipboardData.getData('text/plain');
    document.execCommand('insertText', false, text);
  }

  // Vue 데이터 모델을 업데이트하는 로직은 그대로 유지할 수 있습니다.
  const content = e.target.innerHTML;
  console.log('최종 붙여넣기 후 내용:', content);
};
watch(selectedLots, (newValue) => {
  if (newValue?.length > 0) {
    // wafer lot
    formDataTemp.wafer_lot_no = newValue.join(',');

    // wafer mark (중복 제거 + 안전)
    const waferMarks = new Set(
      newValue
        .map(v => v?.split('/')?.[1] || '-')
        .filter(Boolean)
    );

    formDataTemp.wafer_mark = [...waferMarks].join(', ');

    // box id (중복 제거 + null 방지)
    const boxIds = new Set(
      newValue
        .map(lot => {
          const val = boxMap.value?.get(lot);
          return val ? val.split('/')?.[1] : '-';
        })
        .filter(Boolean)
    );

    formDataTemp.box_id = [...boxIds].join(',');

  } else {
    formDataTemp.wafer_lot_no = '';
    formDataTemp.wafer_mark = '';
    formDataTemp.box_id = '';
  }
});
watch(dotincay, (newValue) => {
  if (newValue.length > 0) {
    formDataTemp.reliability_item = newValue
      .join(',');
  } else {
    // 2026-12-09 수정: 모두 풀면 신뢰성을 비움 (이전에는 신뢰성은 그대로 두고 Wafer 마킹을 지웠음)
    formDataTemp.reliability_item = '';
  }
});

watch(() => formData.dc_meterial, (newValue) => {
  if (newValue === 'HS') {
    formDataTemp.dc_blade_thickness = '50/30um(step cut)';
  }
});

watch(size, (newSize) => {
  if (!newSize) {
    pkgNameList.value = [];
    return;
  }

  const filtered = fileCodeList.value
    .filter(v => v.fsize === newSize)
    .map(v => v.fpkg);
  pkgNameList.value = [...new Set(filtered)];
  pkgName.value = "";
});

// ═════════════════════════════════════════════════════════════
// Product Size 추정 (2026-12-09 사용자 요청)
//  - SAP·MES 에서 Product Size 를 못 가져왔을 때만 (빈칸일 때)
//  - MES PKG 글(예: "PCB; SCSP, W7-A, 4307pcs/Sheet")의 시트당 수량으로 추정
//    저장된 CSP 의뢰서 중 MES PKG 에 크기 숫자가 있는 것(예: "PCB; 1411, QZ-G, 4307pcs/Sheet")에서
//    시트당 수량 → 크기 짝을 모아, 한 가지 크기로만 쓰인 수량일 때만 추정
//  - 추정 크기는 반드시 Chip size 보다 커야 함 (가로·세로 각각 큰 쪽끼리, 작은 쪽끼리 비교)
//  - 팝업으로 한 번 더 확인받은 뒤에만 채움
// ═════════════════════════════════════════════════════════════
const PKG_SIZE_RE = /;\s*(\d+)\s*,/;
const PKG_PCS_RE = /([\d,]+)\s*pcs/i;

/** "1411" → [1.4, 1.1] (mm). 4자리 숫자가 아니면 null */
function sizeCodeToDims(code: string): [number, number] | null {
  if (!/^\d{4}$/.test(code)) return null;
  return [Number(code.slice(0, 2)) / 10, Number(code.slice(2)) / 10];
}
/** "1.03*1.33" → [1.03, 1.33]. 형식이 다르면 null */
function parseDims(text: any): [number, number] | null {
  const m = String(text ?? "").match(/(\d*\.?\d+)\s*[*xX×]\s*(\d*\.?\d+)/);
  if (!m) return null;
  const a = Number(m[1]), b = Number(m[2]);
  return a > 0 && b > 0 ? [a, b] : null;
}
/** 추정 크기가 Chip 보다 큰지: 긴 변끼리, 짧은 변끼리 모두 커야 함 */
function isLargerThanChip(pkg: [number, number], chip: [number, number]) {
  const p = [...pkg].sort((x, y) => y - x), c = [...chip].sort((x, y) => y - x);
  return p[0] > c[0] && p[1] > c[1];
}

async function suggestProductSize() {
  try {
    if ((formData.default_productSize ?? "").toString().trim()) return; // 이미 값이 있음
    const mesPkg = (formData.system_mes_pkg ?? "").toString();
    if (!mesPkg || PKG_SIZE_RE.test(mesPkg)) return; // MES 정보가 없거나, 크기 숫자가 있는데 빈칸이면 추정 대상 아님
    const pcsMatch = mesPkg.match(PKG_PCS_RE);
    if (!pcsMatch) return;
    const pcs = pcsMatch[1].replace(/,/g, "");

    // 저장된 CSP 의뢰서에서 시트당 수량 → 크기 짝 모으기
    const res = await axios.get("/csp/getcspform", { params: { modelCode: "", username: "x" } });
    const counter: Record<string, number> = {};
    for (const f of (res.data ?? []) as any[]) {
      const p = (f.system_mes_pkg ?? "").toString();
      const s = p.match(PKG_SIZE_RE), q = p.match(PKG_PCS_RE);
      if (s && q && q[1].replace(/,/g, "") === pcs) counter[s[1]] = (counter[s[1]] ?? 0) + 1;
    }
    const codes = Object.keys(counter);
    if (codes.length !== 1) {
      ElMessage.warning(codes.length === 0
        ? L(`MES 에 Product Size 정보가 없고, 같은 시트당 수량(${pcs}pcs/Sheet)의 기록도 없어 추정할 수 없습니다. Product Size 를 직접 선택하세요.`,
            `MES に Product Size の情報がなく、同じシート当たり数量(${pcs}pcs/Sheet)の記録もないため推定できません。Product Size を直接選択してください。`)
        : L(`같은 시트당 수량(${pcs}pcs/Sheet)에 크기가 여러 가지(${codes.join(", ")})라 추정할 수 없습니다. Product Size 를 직접 선택하세요.`,
            `同じシート当たり数量(${pcs}pcs/Sheet)にサイズが複数(${codes.join(", ")})あるため推定できません。Product Size を直接選択してください。`));
      return;
    }
    const code = codes[0];
    const dims = sizeCodeToDims(code);
    if (!dims) return;
    const label = `${dims[0].toFixed(2)}*${dims[1].toFixed(2)}`; // 예: 1411 → 1.40*1.10 (선택 목록 형식)

    const chip = parseDims(formData.wafer_chip_size);
    if (!chip) {
      ElMessage.warning(L(`Chip size 를 확인할 수 없어 Product Size 추정값(${label})을 채우지 않았습니다. 직접 선택하세요.`,
        `Chip size を確認できないため、Product Size の推定値(${label})は入力しませんでした。直接選択してください。`));
      return;
    }
    if (!isLargerThanChip(dims, chip)) {
      ElMessage.warning(L(`추정한 Product Size(${label})가 Chip size(${formData.wafer_chip_size})보다 크지 않아 채우지 않았습니다. 직접 선택하세요.`,
        `推定した Product Size(${label})が Chip size(${formData.wafer_chip_size})より大きくないため入力しませんでした。直接選択してください。`));
      return;
    }

    const big = `<b style="color:#c00000;font-size:16px">${label}</b>`;
    await ElMessageBox.confirm(
      isJa
        ? `MES PKG 情報に Product Size がありません。<br/>` +
          `(MES PKG: ${mesPkg})<br/><br/>` +
          `シート当たり数量 <b>${pcs}pcs/Sheet</b> の既存依頼書 <b>${counter[code]}件</b> がすべて <b>${code}</b> のため<br/>` +
          `Product Size を ${big} と推定しました。<br/>` +
          `Chip size(${formData.wafer_chip_size})より大きいことを確認しました。<br/><br/>` +
          `この値で入力しますか?(推定値のため、正しいか必ず確認してください)`
        : `MES PKG 정보에 Product Size 가 없습니다.<br/>` +
          `(MES PKG: ${mesPkg})<br/><br/>` +
          `시트당 수량 <b>${pcs}pcs/Sheet</b> 인 기존 의뢰서 <b>${counter[code]}건</b>이 모두 <b>${code}</b> 이므로<br/>` +
          `Product Size 를 ${big} 로 추정했습니다.<br/>` +
          `Chip size(${formData.wafer_chip_size})보다 큰 것을 확인했습니다.<br/><br/>` +
          `이 값으로 채울까요? (추정값이므로 맞는지 꼭 확인하세요)`,
      L("Product Size 추정", "Product Size の推定"),
      { confirmButtonText: L("채우기", "入力する"), cancelButtonText: L("직접 선택", "直接選択"), type: "warning", dangerouslyUseHTMLString: true }
    );
    formData.default_productSize = label;
    formDataTemp.default_productSize = label;
    ElMessage.success(L(`Product Size 를 ${label} 로 채웠습니다. 저장해야 반영됩니다.`,
      `Product Size を ${label} にしました。保存すると反映されます。`));
  } catch (e) {
    if (e === "cancel" || e === "close") return; // 사용자가 직접 선택하기로 함
    console.error("Product Size 추정 실패:", e);
  }
}

// ═════════════════════════════════════════════════════════════
// 이전 차수 불러오기 (2026-12-09 사용자 요청, FAB 투입계획서 불러오기와 같은 차수 규칙)
//  - 일반 기종: 앞 10자리가 같고 차수(11번째 자리)가 낮거나 같은(다른 변형) CSP 의뢰서
//  - DV(D / M 으로 시작): 2~8번째 자리가 같은 T 기종 의뢰서 + 앞선 차수·변형의 DV 의뢰서
//  - 보라색(SAP·MES) 항목은 절대 불러오지 않음. Product Size / B/G Thickness(SAP·MES 자동값),
//    신뢰성 / CER 0-2 확인(사용자 결정), JIG 연결방식 글(작성 화면에 보이지 않는 값)도 불러오지 않음
//  - 그림·첨부파일은 불러옴 (작성 화면에 보이는 칸만, 같은 이름은 1번만)
// ═════════════════════════════════════════════════════════════
const LOAD_FIELDS: { key: keyof ApplicationData; label: string }[] = [
  { key: "default_requireAmount", label: "의뢰수량" },
  { key: "default_pkgRequirement", label: "포장요구사항" },
  { key: "wafer_sin", label: "SiN Open Size" },
  { key: "pkg_dmc", label: "DMC" },
  { key: "pkg_note", label: "PKG 주의사항" },
  { key: "bump_map", label: "Bump Map" },
  { key: "bg_afterthickness", label: "B/G 후 두께" },
  { key: "dc_meterial", label: "D/C 재질" },
  { key: "dc_blade_thickness", label: "D/C 날 두께" },
  { key: "dc_thickness", label: "DicingLine Thickness" },
  { key: "fb_direction", label: "F/B 조립 방향 (글)" },
  { key: "fb_note", label: "F/B 주의사항 (글)" },
  { key: "fb_1_numbering", label: "F/B#1 MAP Name" },
  { key: "fb_2_spl", label: "F/B#2 Numbering SPL (글)" },
  { key: "mk_note", label: "M/K 주의사항" },
  { key: "pd_dicing_line_size", label: "P/D Dicing Line Size" },
  { key: "pd_note", label: "P/D 주의사항" },
  { key: "el_ir_test", label: "IR Test" },
  { key: "el_jig_vers", label: "E/L JIG version" },
  { key: "el_jig_spara", label: "Jig S_para 측정" },
  { key: "el_evb_flag", label: "EVB 전달 여부" },
  { key: "el_qty", label: "JIG 측정 수량" },
  { key: "el_EVB_setup_port", label: "EVB Setup Port (글)" },
  { key: "el_carrier_tape", label: "Packing Carrier Tape" },
  { key: "pak_direction", label: "포장 방향" },
  { key: "analysis_fa_lcr", label: "LCR 측정" },
  { key: "analysis_fa_item", label: "추가 분석 요청 사항" },
  // 신뢰성, CER 0-2 확인은 불러오지 않음 (2026-12-09 사용자 결정)
];

// 그림·첨부파일 (2026-12-09 사용자 요청: 불러옴). 작성 화면에 보이는 칸만.
// 이전 의뢰서의 파일을 내려받아 "새로 올린 파일"로 넣음 → 저장할 때 이 기종의 파일로 새로 저장됨
const LOAD_FILE_CELLS: { cells: string[]; label: string; target: () => Ref<File[]> }[] = [
  { cells: ["FB1"], label: "F/B 조립 방향 그림", target: () => imagesetFB1 },
  { cells: ["FB2"], label: "F/B 주의사항 그림", target: () => imagesetFB2 },
  { cells: ["FB3"], label: "F/B#1 그림", target: () => imagesetFB3 },
  { cells: ["FB4"], label: "F/B#2 그림", target: () => imagesetFB4 },
  { cells: ["MK1"], label: "Marking 그림", target: () => imagesetMK1 },
  { cells: ["JIG1"], label: "JIG 연결방식 그림", target: () => imagesetJIG1 },
  { cells: ["EV1"], label: "EVB Setup Port 그림", target: () => imagesetEV1 },
  { cells: ["SS1"], label: "PKG 첨부파일", target: () => filesetSS1 },
  { cells: ["WMA1", "MWA1"], label: "DataSheet", target: () => filesetMWA1 },
];
const loadFilesLoading = ref(false);
// 고른 의뢰서의 그림·첨부파일 목록 (전부). 같은 파일이 여러 번 저장된 경우가 많아(예: DataSheet 12번)
// 내려받은 뒤 "같은 칸 + 같은 이름 + 같은 크기"면 1번만 넣음 (이름만 같고 내용이 다른 그림 'image.png' 등은 모두 넣음)
const loadSourceImages = ref<any[]>([]);

const loadFilePreview = computed(() =>
  LOAD_FILE_CELLS.map((g) => ({
    cell: g.cells[0],
    label: loadLabel(g.label),
    // 미리보기는 이름만 한 번씩 표시
    names: [...new Set(loadSourceImages.value.filter((i) => g.cells.includes(i.cell_name)).map((i) => i.file_name || "(이름 없음)"))],
  })).filter((g) => g.names.length)
);
// (watch 는 loadSelected 선언 뒤에 둠)
async function refreshLoadSourceImages(name: string) {
  loadSourceImages.value = [];
  if (!name) return;
  loadFilesLoading.value = true;
  try {
    const res = await axios.get("/csp/getcsperpmes", { params: { modelCode: name } });
    if (loadSelected.value !== name) return; // 그 사이 다른 의뢰서를 고름
    const cells = LOAD_FILE_CELLS.flatMap((g) => g.cells);
    loadSourceImages.value = ((res.data?.image_List ?? []) as any[]).filter((i) => cells.includes(i.cell_name));
  } catch (e) {
    console.error("그림·첨부파일 목록 조회 실패:", e);
  } finally {
    if (loadSelected.value === name) loadFilesLoading.value = false;
  }
}
// 보라색이지만 손으로 고칠 수 있는 칸: 다시 그릴 때 입력 중인 값이 사라지지 않게 formData 로 옮겨 둠
const PURPLE_EDITABLE: (keyof ApplicationData)[] = ["wafer_pad_type", "wafer_send_quantity", "pkg_meterial"];

const renderKey = ref(0);
const loadDialogVisible = ref(false);
const loadListLoading = ref(false);
const loadCandidates = ref<any[]>([]);
const loadSelected = ref("");
const loadApplying = ref(false); // 그림·첨부파일 내려받는 중
watch(loadSelected, (name) => refreshLoadSourceImages(name));

// 미리보기 항목 이름 (WJC 일본어)
const JA_LOAD_LABELS: Record<string, string> = {
  "의뢰수량": "依頼数量", "포장요구사항": "梱包要求事項", "PKG 주의사항": "PKG 注意事項", "B/G 후 두께": "B/G 後厚さ",
  "D/C 재질": "D/C 材質", "D/C 날 두께": "D/C ブレード厚さ", "F/B 조립 방향 (글)": "F/B 組立方向 (文)",
  "F/B 주의사항 (글)": "F/B 注意事項 (文)", "F/B#2 Numbering SPL (글)": "F/B#2 Numbering SPL (文)",
  "M/K 주의사항": "M/K 注意事項", "P/D 주의사항": "P/D 注意事項", "Jig S_para 측정": "Jig S_para 測定",
  "EVB 전달 여부": "EVB 引渡し有無", "JIG 측정 수량": "JIG 測定数量", "EVB Setup Port (글)": "EVB Setup Port (文)",
  "포장 방향": "梱包方向", "LCR 측정": "LCR 測定", "추가 분석 요청 사항": "追加分析依頼事項",
  "F/B 조립 방향 그림": "F/B 組立方向 画像", "F/B 주의사항 그림": "F/B 注意事項 画像", "F/B#1 그림": "F/B#1 画像",
  "F/B#2 그림": "F/B#2 画像", "Marking 그림": "Marking 画像", "JIG 연결방식 그림": "JIG 接続方式 画像",
  "EVB Setup Port 그림": "EVB Setup Port 画像", "PKG 첨부파일": "PKG 添付ファイル",
};
const loadLabel = (ko: string) => (isJa ? JA_LOAD_LABELS[ko] ?? ko : ko);

function loadValueText(key: keyof ApplicationData, v: any): string {
  const s = (v ?? "").toString().trim();
  if (key === "pak_direction")
    return ({ default: L("표준 방향", "標準方向"), QPX: L("QPX 방향", "QPX 方向") } as Record<string, string>)[s] ?? s;
  if (key === "bump_map" && s === "Marking WHC") return "Bump Map File";
  return s;
}
const loadPreview = computed(() => {
  const src = loadCandidates.value.find((c) => c.default_modelName === loadSelected.value);
  if (!src) return [];
  return LOAD_FIELDS.map((f) => ({ label: loadLabel(f.label), value: loadValueText(f.key, src[f.key]) }));
});

async function openLoadDialog() {
  const name = (formData.default_modelName ?? "").toString().trim().toUpperCase();
  const cur = parseRevision(name);
  if (!cur) {
    ElMessage.warning(L("기종명이 12자리가 아니라 이전 차수를 찾을 수 없습니다.", "機種名が12桁ではないため、前回の依頼書を探せません。"));
    return;
  }
  loadSelected.value = "";
  loadCandidates.value = [];
  loadDialogVisible.value = true;
  loadListLoading.value = true;
  try {
    const dv = isDvProductName(name);
    const core = name.slice(1, 8); // DV: 2~8번째 자리 (예: 'XG35MQ4')
    const res = await axios.get("/csp/getcspform", { params: { modelCode: dv ? core : cur.base, username: "x" } });
    const rows = ((res.data ?? []) as any[])
      .map((r) => ({ row: r, name: (r.default_modelName ?? "").toString().trim().toUpperCase() }))
      .map((x) => ({ ...x, rev: parseRevision(x.name) }))
      .filter((x) => x.rev && x.name !== name);
    let picked;
    if (!dv) {
      // 낮은 차수 + 같은 차수의 다른 변형 (2026-12-09 사용자 결정: 002E → 002F 도 후보)
      picked = rows.filter((x) => x.rev!.base === cur.base && x.rev!.order <= cur.order);
    } else {
      const isEarlier = (r: any) => r.order < cur.order || (r.order === cur.order && r.variant < cur.variant);
      picked = rows.filter((x) =>
        x.name.slice(1, 8) === core &&
        (x.name[0] === "T" || (isDvProductName(x.name) && isEarlier(x.rev)))
      );
    }
    // T 기종 먼저, 그다음 차수·변형 순. 마지막(가장 최근 차수)을 기본 선택
    picked.sort((a, b) =>
      (a.name[0] === "T" ? 0 : 1) - (b.name[0] === "T" ? 0 : 1) ||
      a.rev!.order - b.rev!.order || a.rev!.variant - b.rev!.variant);
    loadCandidates.value = picked.map((x) => x.row);
    // 기본 선택: 현재 P/N 바로 앞의 것 (같은 차수의 뒤 변형만 있으면 목록의 마지막)
    const before = dv ? picked : picked.filter((x) =>
      x.rev!.order < cur.order || (x.rev!.order === cur.order && x.rev!.variant < cur.variant));
    const pool = before.length ? before : picked;
    const def = pool[pool.length - 1];
    if (def) loadSelected.value = def.row.default_modelName;
  } catch (e) {
    console.error("이전 차수 조회 실패:", e);
    ElMessage.error(L("이전 차수 의뢰서를 불러오지 못했습니다.", "前回の依頼書を読み込めませんでした。"));
  } finally {
    loadListLoading.value = false;
  }
}

async function applyLoad() {
  const src = loadCandidates.value.find((c) => c.default_modelName === loadSelected.value);
  if (!src || loadApplying.value) return;
  if (loadFilesLoading.value) {
    ElMessage.warning(L("그림·첨부파일 목록을 아직 불러오는 중입니다. 잠시 후 다시 누르세요.", "画像・添付ファイルの一覧を読み込み中です。少し待ってからもう一度押してください。"));
    return;
  }
  // 입력 중이던 보라색 편집 칸 값 보존 (값이 있을 때만)
  for (const k of PURPLE_EDITABLE) {
    const t = (formDataTemp as any)[k];
    if (t !== undefined && t !== null && String(t) !== "") (formData as any)[k] = t;
  }
  // 그림·첨부파일: 먼저 모두 내려받음 (실패한 것은 알리고, 받은 것만 넣음)
  loadApplying.value = true;
  let fileFail = 0;
  // 원래 순서를 지키려고 목록과 같은 자리에 받아 둠
  const downloaded: (File | null)[] = [];
  try {
    await Promise.all(loadSourceImages.value.map(async (img, i) => {
      try {
        const res = await axios.get("/csp/fileDownload", { params: { img_id: img.img_id }, responseType: "blob" });
        const blob = res.data as Blob;
        downloaded[i] = new File([blob], img.file_name || `${img.cell_name}.jpg`, { type: blob.type });
      } catch (e) {
        console.error("파일 내려받기 실패:", img, e);
        downloaded[i] = null;
        fileFail++;
      }
    }));
  } finally {
    loadApplying.value = false;
  }
  let fileOk = 0;
  const seen = new Set<string>();
  loadSourceImages.value.forEach((img, i) => {
    const g = LOAD_FILE_CELLS.find((c) => c.cells.includes(img.cell_name));
    const file = downloaded[i];
    if (!g || !file) return;
    const key = `${g.cells[0]}|${file.name}|${file.size}`; // 같은 칸·이름·크기 = 같은 파일 → 1번만
    if (seen.has(key)) return;
    seen.add(key);
    g.target().value.push(file);
    fileOk++;
  });

  for (const f of LOAD_FIELDS) {
    const v = src[f.key] ?? "";
    (formData as any)[f.key] = v;
    (formDataTemp as any)[f.key] = v;
  }
  await nextTick();
  // D/C 재질이 HS 이면 날 두께를 자동으로 바꾸는 동작이 있으므로, 불러온 날 두께로 다시 맞춤
  formDataTemp.dc_blade_thickness = src.dc_blade_thickness ?? "";
  formData.dc_blade_thickness = src.dc_blade_thickness ?? "";
  renderKey.value++; // 표를 다시 그려 글 칸에 불러온 값이 보이게 함
  loadDialogVisible.value = false;
  if (fileFail) {
    ElMessageBox.alert(
      L(`${src.default_modelName} 의 내용을 불러왔지만, 그림·첨부파일 ${fileFail}개는 내려받지 못했습니다.<br/>` +
        `(받은 파일 ${fileOk}개) 빠진 파일은 직접 올려 주세요.`,
        `${src.default_modelName} の内容を読み込みましたが、画像・添付ファイル ${fileFail} 件はダウンロードできませんでした。<br/>` +
        `(取得できたファイル ${fileOk} 件) 不足分は直接アップロードしてください。`),
      L("불러오기", "読み込み"), { type: "warning", dangerouslyUseHTMLString: true });
  } else {
    ElMessage.success(L(`${src.default_modelName} 의 내용을 불러왔습니다 (그림·첨부파일 ${fileOk}개). 확인 후 저장하세요.`,
      `${src.default_modelName} の内容を読み込みました(画像・添付ファイル ${fileOk} 件)。確認してから保存してください。`));
  }
}

</script>

<script lang="ts">
export default {};
</script>

<style scoped>
@import "../../../assets/style/cspRequest.css";

/* 필수 항목 (2026-12-09): 비어 있으면 빨간색 */
.required-mark {
  color: #c00000;
  font-weight: bold;
  font-size: 11px;
  margin-left: 4px;
}
td.required-empty {
  background-color: #fde2e2 !important;
  outline: 2px solid #f56c6c;
  outline-offset: -2px;
}

/* 이전 차수 불러오기 팝업 (2026-12-09) */
.load-guide {
  margin: 0 0 10px;
  line-height: 1.7;
}
.load-warn {
  color: #c00000;
  font-weight: bold;
}
.load-preview-title {
  margin: 14px 0 6px;
  font-weight: bold;
}
.load-preview {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
}
.load-preview th,
.load-preview td {
  border: 1px solid #ebeef5;
  padding: 3px 8px;
  text-align: left;
  white-space: pre-wrap;
}
.load-preview th {
  width: 190px;
  background: #f5f7fa;
  color: #606266;
  font-weight: 600;
}
.load-empty {
  color: #c0c4cc;
}
</style>




<!-- 
  API NOTE
    10.20.10.128

    "fbasecode": "WSG42AA50T00",
    "fpkgcode": "MG41W9A50CD",
    "fepoxycode": "0103W00C23N",


    "fmname": "TSG42AA5002C",
    "fpkgpartnumber": "A5-C",
    "fepoxypurpose": "230",

-->

<!-- 
  먼저 formDataTemp에 저장후 formData 로 이동 안그럼 content 모씀

-->

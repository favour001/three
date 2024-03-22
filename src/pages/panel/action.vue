<template>
  <div class="action">
    <div class="panel-container">
      <div class="panel-header">
        <div class="container">
          <div class="title">动作</div>
          <div class="attachment">
            <div class="attachment-container"></div>
            <div class="attachment-container">
              <button class="attachment-button" @click="openDialog">
                <PlusOutlined />
              </button>
            </div>
          </div>
        </div>
      </div>
      <div class="item">
        <div class="root-selection">
          <div class="trigger">
            <div class="container">
              <div class="close">
                <div class="close-icon"><CloseOutlined class="ant-icon-13"/></div>
              </div>
              <div class="item-wrapper">
                <div class="item-content">
                  <div class="item-text">
                    漫游
                    <div class="container">
                      <div class="bauble"><EyeOutlined class="ant-icon-13"/></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <custom-dialog ref="model" title="动作">
      <slot>
        <div class="content">
          <div class="constainer">
            <div class="panel-header">
              <div class="container">
                <div class="title">
                  动作列表
                </div>
                <div class="action-header-tool attachment">
                  <div class="attachment-container"></div>
                  <div class="attachment-container">
                    <button class="attachment-button">
                      <PlusOutlined class="ant-icon-13"/>
                    </button>
                  </div>
                </div>
              </div>
            </div>
            <div class="item">
              <div class="trigger">
                <div class="content info-panel">
                  <InfoCircleOutlined class="ant-icon-13"/>
                  <div class="item-text">
                    添加动作
                  </div>
                </div>
                <div class="container empty-panel">
                  <div class="item-wrapper">
                    <div class="empty-panel-button">
                      <button class="container action-button">
                        <div class="action-button-content">
                          <Rotate class="custom-icon"/>
                          <div class="action-button-text">旋转</div>
                          <PlusOutlined class="icon-visible"/>
                        </div>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </slot>
    </custom-dialog>
  </div>
</template>
<script setup lang="ts">
import {InfoCircleOutlined, CloseOutlined, PlusOutlined, EyeOutlined} from "@ant-design/icons-vue";
import Add from '@/assets/svg_icon/add.svg?component'
import Rotate from '@/assets/svg_icon/rotate.svg?component'
import global from "@/utils/global.ts";
import {onMounted, ref} from "vue";
import CustomDialog from "@/components/dialog.vue";
const model = ref<any>()
const openDialog = () => {
  global.popupOpen = true
  model.value.modelShow()
}

onMounted(()=>{
  model.value.modelShow()
})

</script>
<style scoped lang="scss">
.action-header{
  display: flex;
  justify-content: space-between;
}
</style>
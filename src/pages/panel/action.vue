<template>
  <div class="action">
    <div class="panel-container">
      <div class="panel-header">
        <div class="container">
          <div class="title">动作</div>
          <div class="attachment">
            <div class="attachment-container"></div>
            <div class="attachment-container">
              <a-dropdown placement="bottomRight" trigger="['click']">
                <template #overlay>
                  <a-menu class="group" @click="handleMenuClick">
                    <a-menu-item class="item item-container" :key="item.key" v-for="(item,index) in action.list">
                      <div class="item-icon">
                        <SvgIcon :name="item.icon" size="18"/>
                      </div>
                      <div class="item-label">
                        {{ item.name }}
                      </div>
                    </a-menu-item>
                  </a-menu>
                </template>
                <button class="attachment-button">
                  <SvgIcon name="add"/>
                </button>
              </a-dropdown>
            </div>
          </div>
        </div>
      </div>
      <div class="item">
        <div class="root selection-border" v-if="actionList.length">
          <div class="trigger" v-for="item in actionList">
            <div class="container">
              <div class="close">
                <div class="close-icon"><SvgIcon name="close"/></div>
              </div>
              <div class="item-wrapper">
                <button class="item-content">
                  <SvgIcon :name="item.icon"/>
                    <div class="item-text">
                      {{item.name}}
                      <div class="container">
                        <div class="bauble">
                          <SvgIcon name="eye_open"/>
                        </div>
                      </div>
                    </div>
                </button>
              </div>
            </div>
          </div >
        </div>
      </div>
    </div>
    <custom-dialog ref="model" title="动作">
      <slot>
        <div class="dialog-root">
          <div class="dialog-container">
            <div class="content">
              <div class="panel-container form-container no-background-color" v-for="item in actionConfig">
                <div class="panel-header" v-if="item.name">
                  <div class="container">
                    <div class="title">{{ item.name }}</div>
                  </div>
                  <div class="attachment">
                    <div class="attachment-container"></div>
                    <div class="attachment-container"></div>
                  </div>
                </div>
                <div class="item">

                  <div class="panel-lr" v-for="(formItem, formKey) in item.form">
                      <div class="container">
                        <div class="panel-lr-label">{{ formItem.label }}</div>
                        <div class="panel-input-container" v-if="formItem.type == 'select'">
                          <a-select
                              v-model:value="item.value"
                              :options="formItem.options"
                              size="small"
                              :bordered="false"
                              class="panel-select"
                              popupClassName="select-options"
                          >
                            <template #suffixIcon><SvgIcon name="chevrondown" /></template>
                          </a-select>
                        </div>
                        <div class="panel-input-container" v-if="formItem.type == 'inputnumber'">
                          <custom-input-number v-model:value="formItem.value" :prefix="formItem.prefix" ></custom-input-number>
                        </div>
                        <div class="panel-form-container" :style="formItem.style" v-if="formItem.type == 'multipart'">
                          <div class="panel-form-item" v-for="formItemComponent in formItem.items">
                            <a-select
                                v-model:value="formItemComponent.value"
                                :options="formItemComponent.options"
                                size="small"
                                :bordered="false"
                                class="panel-select"
                                popupClassName="select-options"
                                defaultActiveFirstOption
                                v-if="formItemComponent.type == 'select'"
                            >
                              <template #suffixIcon><SvgIcon name="chevrondown" /></template>
                            </a-select>
                            <custom-input-number :disabled="formItemComponent.disabled" v-model:value="formItemComponent.value" :prefix="formItemComponent.prefix"  v-if="formItemComponent.type == 'inputnumber'"></custom-input-number>
                          </div>
                        </div>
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
import SvgIcon from '@/components/svg-icon.vue'
import global from "@/utils/global.ts";
import {onMounted, ref} from "vue";
import CustomDialog from "@/components/dialog.vue";
import type { MenuProps } from 'ant-design-vue';

import {store} from "@/stores/useStore";
import CustomInputNumber from "@/components/inputNumber.vue";


import { theme } from 'ant-design-vue';
const { useToken } = theme;


const props = defineProps<{
  action:any
}>()

const model = ref<any>()

const actionList = ref<any>([])
const actionConfig = ref();
const openDialog = () => {

  model.value.modelShow()
}

const handleMenuClick: MenuProps['onClick'] = e => {
  console.log('click', e);
  let action = props.action.list.filter(item => item.key == e.key)[0];
  store.setPushAction(store.getObject3dUUID,action)
  actionList.value = store.getObject3dAction(store.getObject3dUUID)
  actionConfig.value = action.config
  model.value.modelShow()
};

onMounted(()=>{
  console.log(store.actions)
  // console.log(props.list)
  // model.value.modelShow()
})

</script>
<style scoped lang="scss">
.action-header{
  display: flex;
  justify-content: space-between;
}
</style>
<template>
  <div class="scene">
    <div class="panel-container no-background-color outer-container">
      <div class="panel-header">
        <div class="container">
          <div class="title">{{property.title}}</div>
          <div class="attachment">
            <div class="attachment-container"></div>
            <div class="attachment-container"></div>
          </div>
        </div>
      </div>
      <div class="item">
        <div class="item-container extra-panel-children" v-for="formItem in property.form">
          <div class="panel-lr">
            <div class="container">
              <div class="panel-lr-label">{{ formItem.name }}</div>
              <div class="right-sider">
                <div :style="items.style" v-for="items in formItem.items">
                  <v-menu
                      class="open-color-picker"
                      v-model="menu"
                      :close-on-content-click="false"
                      location="bottom"
                      v-if="items.type == 'colorpicker'"
                  >
                    <template v-slot:activator="{ props }">
                      <div class="color-square" :style="{'--color':items.value}" v-bind="props"></div>
                    </template>
                    <v-color-picker class="color-picker" v-model="items.value" :modes="items.modes" elevation="0" width="206" @update:modelValue="updateBackgroundColor" ></v-color-picker>
                  </v-menu>
                  <a-input class="panel-input" v-model:value="items.value" :bordered="false" size="small" @focus="inputfocus"  @blur="inputblur($event,property)" v-if="items.type == 'input'" />
                  <custom-input-number v-model:value="items.value" :step="items.step" :min="items.min" :max="items.max" @updateValue="updateOpacity" v-if="items.type == 'inputnumber'" ></custom-input-number>
                </div>
              </div>
            </div>
          </div>
        </div>
          <div class="panel-container" v-for="(item,key) in property.list" >
            <div class="panel-header">
              <div class="container">
                <div class="title">{{ item.name }}</div>
                <div class="attachment">
                  <div class="attachment-container"></div>
                  <div class="attachment-container"></div>
                </div>
              </div>
            </div>
            <div class="item">
              <div class="panel-lr" v-for="formItem in item.form">
                <div class="container">
                  <div class="panel-lr-label">{{ formItem.name }}</div>
                  <div class="right-sider">
                    <div v-for="items in formItem.items" :class="[items.className]" :style="items.style" v-if="formItem.type == 'multipart'">
                      <v-menu
                          class="open-color-picker"
                          :close-on-content-click="false"
                          location="bottom"
                          v-if="items.type == 'colorpicker'"
                      >
                        <template v-slot:activator="{ props }">
                          <div class="color-square" :style="{'--color':items.value}" v-bind="props"></div>
                        </template>
                        <v-color-picker class="color-picker" v-model="items.value" :modes="items.modes" elevation="0" width="206" @update:modelValue="updateColor"></v-color-picker>
                      </v-menu>
                      <a-input class="panel-input" v-model:value="items.value" :bordered="false" size="small" @focus="inputfocus" @blur="inputblur($event,item)" v-if="items.type == 'input'" />
                      <custom-input-number v-model:value="items.value" :min="items.min" :max="items.max" :step="items.step" @updateValue="updateNumber($event,item)" v-if="items.type == 'inputnumber'" ></custom-input-number>
                      <slider :max="items.max" :min="items.min" :step="items.step" v-model:value="items.value" @updateValue="updateSlider($event,item)" v-if="items.type == 'slider'"></slider>
                    </div>
                    <a-select
                        v-model:value="formItem.value"
                        :options="formItem.options"
                        size="small"
                        :bordered="false"
                        class="panel-select"
                        popupClassName="select-options"
                        defaultActiveFirstOption
                        v-if="formItem.type == 'select'"
                    >
                      <template #suffixIcon><SvgIcon name="chevrondown" /></template>
                    </a-select>
                    <custom-radio v-if="formItem.type == 'radio'" :options="formItem.options" :name="formItem.name"></custom-radio>
                  </div>
                </div>
              </div>
            </div>
          </div>
      </div>
    </div>

  </div>
</template>
<script setup lang="ts">

import { transformColor } from '@/utils/util.js';
import { ref } from "vue";
//全局
import CustomInputNumber from "@/components/inputNumber.vue";
import CustomRadio from "@/components/radio.vue";
import Slider from "@/components/slider.vue";
import SvgIcon from "@/components/svg-icon.vue";

const menu = ref<boolean>(false)

import { sceneProperty, lightProperty } from "@/three/attribute/class/index.ts"
const props = defineProps<{
  property:any
}>()
const updateBackgroundColor = (res:any) => {
  let color:any = transformColor(res);
  sceneProperty.setBackgroundColor(color)
}
const inputblur = (value,item) => {
  let hex = value.target.value
  if (!item?.field){
    sceneProperty.updateHex(hex)
  }
  switch (item.field) {
    case 'light':
      lightProperty.updateHex(hex)
      break;
  }
}

const inputfocus = () => {
  // Hex.value = backgroundcolor.Hex
}
const updateOpacity = (res) => {
  let { value } = res
  sceneProperty.updateOpacity(value)
}

const updateColor = (res:any) => {
  let color:any = transformColor(res);
  lightProperty.updateColor(color)
}

const updateNumber = (res,item) => {
  let { value } = res
  switch (item.field) {
    case 'light':
      lightProperty.updateIntensity(value)
      break;
  }
}

const updateSlider = (res,item) => {
  let { value } = res
  switch (item.field) {
    case 'light':
      lightProperty.updateIntensity(value)
      break;
  }
}

</script>
<style scoped lang="scss">

</style>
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
        <div class="item-container extra-panel-children">
          <div class="panel-lr" v-for="formItem in property.form">
            <div class="container">
              <div class="panel-lr-label">{{ formItem.name }}</div>
              <div class="right-sider">
                <div style="width: 100%" :style="items.style" v-for="items in formItem.items" v-if="formItem.type == 'multipart'">
                  <v-menu
                      class="open-color-picker"
                      v-model="menu"
                      :close-on-content-click="false"
                      location="bottom"
                      v-if="items.type == 'colorpicker'"
                  >
                    <template v-slot:activator="{ props }">
                      <div class="color-square" :style="{'--color':values[property.field][items.code].value}" v-bind="props"></div>
                    </template>
                    <v-color-picker class="color-picker" v-model="values[property.field][items.code].value" :modes="items.modes" elevation="0" width="206" @update:modelValue="updateColor($event,items)" ></v-color-picker>
                  </v-menu>
                  <a-input class="panel-input" v-model:value="values[property.field][items.code].value" :bordered="false" size="small" @focus="inputfocus"  @blur="inputblur($event,items)" v-if="items.type == 'input'" />
                  <custom-input-number v-model:value="values[property.field][items.code].value" :step="items.step" :min="items.min" :max="items.max" @updateValue="updateNumber($event,items)" v-if="items.type == 'inputnumber'" ></custom-input-number>
                  <custom-slider :max="items.max" :min="items.min" :step="items.step" :amplitude="items.amplitude" v-model:value="values[property.field][items.code].value" @updateValue="updateSlider($event,items)" v-if="items.type == 'slider'"></custom-slider>
                </div>
                <custom-upload :style="formItem.style" :loading="formItem.loading" :accept="formItem.accept" @updateValue="updateUpload($event,formItem)" v-model:value="values[property.field][formItem.code].image.value" :texture="values[property.field][formItem.code].texture.value" v-if="formItem.type == 'upload'"></custom-upload>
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
                          <div class="color-square" :style="{'--color':values[property.field][items.code].value}" v-bind="props"></div>
                        </template>
                        <v-color-picker class="color-picker" v-model="values[property.field][items.code].value" :modes="items.modes" elevation="0" width="206" @update:modelValue="updateColor($event,items)"></v-color-picker>
                      </v-menu>
                      <a-input class="panel-input" v-model:value="values[property.field][items.code].value" :bordered="false" size="small" @focus="inputfocus" @blur="inputblur($event,items)" v-if="items.type == 'input'" />

                      <custom-input-number v-model:value="values[property.field][items.code].value" :min="items.min" :max="items.max" :step="items.step" @updateValue="updateNumber($event,items)" v-if="items.type == 'inputnumber'" ></custom-input-number>
                      <custom-slider :max="items.max" :min="items.min" :step="items.step" :amplitude="items.amplitude" v-model:value="values[property.field][items.code].value" @updateValue="updateSlider($event,items)" v-if="items.type == 'slider'"></custom-slider>
                    </div>
                    <a-select
                        v-model:value="values[property.field][formItem.code].value"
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
                    <custom-radio v-if="formItem.type == 'radio'" v-model:value="values[property.field][formItem.code].value" :options="formItem.options" :name="formItem.name" @updateValue="updateRadio($event,formItem)"></custom-radio>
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
import {onMounted, ref} from "vue";
//全局
import CustomInputNumber from "@/components/inputNumber.vue";
import CustomRadio from "@/components/radio.vue";
import CustomUpload from '@/components/upload.vue'
import CustomSlider from "@/components/slider.vue";
import SvgIcon from "@/components/svg-icon.vue";
//keyvalue
import * as values from '@/three/value/index.ts'

const menu = ref<boolean>(false)

// import { sceneProperty, lightProperty, fogProperty } from "@/three/attribute/class/index.ts"

const props = defineProps<{
  property:any
}>()

const inputblur = (value,item) => {
  let hex = value.target.value
  console.log(hex,item)
  switch (item.field) {
    case 'light.color.hex':
      // lightProperty.updateHex(hex)
      break;
    case 'scene.backgroudcolor.hex':
      // sceneProperty.updateHex(hex)
      break;
  }
}

const inputfocus = () => {
  // Hex.value = backgroundcolor.Hex
}
const updateColor = (res:any,item) => {
  switch (item.code) {
    case 'light.color.rgb':
      // lightProperty.updateColor(res)
      break;
    case 'scene.backgroudcolor.rgba':
      // sceneProperty.updateColor(res)
      break;
  }
}

const updateNumber = (res,item) => {
  console.log(res,item)
  let { value } = res
  switch (item.code) {
    case 'scene.backgroudcolor.opacity':
      // sceneProperty.updateOpacity(value)
      break;
    case 'scene.hdrrotate.rotateY':
      // sceneProperty.updateEnvironmentRotation(value)
      break;
    case 'light.intensity.number':
      // lightProperty.updateIntensity(value)
      break;
  }
}

const updateSlider = (res,item) => {
  let { value } = res
  switch (item.code) {
    case 'light.intensity.number':
      // lightProperty.updateIntensity(value)
      break;
    case 'scene.hdrrotate.rotateY':
      // sceneProperty.updateEnvironmentRotation(value)
      break;
  }
}

const updateRadio = (res,item) => {
  let { value } = res
  switch (item.code) {
    case 'light.ambient':
      // lightProperty.updateEnvironmentVisible(value)
      break;
    case '':
      // fogProperty.updateRadio(value)
      break;
  }
}

const updateUpload = (res,item) => {
  let { value:{target} } = res;
  // sceneProperty.updateLoad(target.result)
}

onMounted(()=>{
  // console.log(value)
  console.log(props.property)
})
</script>
<style scoped lang="scss">

</style>
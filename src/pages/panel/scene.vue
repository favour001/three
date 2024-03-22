<template>
  <div class="scene">
    <div class="panel-container no-background-color">
      <div class="panel-header">
        <div class="container">
          <div class="title">{{property.title}}</div>
          <div class="attachment">
            <div class="attachment-container"></div>
            <div class="attachment-container"></div>
          </div>
        </div>
      </div>
      <div class="item" v-for="(item,key) in property.list">
        <div class="panel-lr">
          <div class="panel-lr-label">{{ item.name }}</div>
          <div class="panel-input-container" v-if="item.englishName == 'backgroundcolor'">
            <div style="flex: 1 1 0">
              <v-menu
                  class="open-color-picker"
                  v-model="menu"
                  :close-on-content-click="false"
                  location="bottom"
              >
                <template v-slot:activator="{ props }">
                  <div class="color-square" :style="{'--color':item.value.rgba}" v-bind="props"></div>
                </template>
                <v-color-picker class="color-picker" v-model="item.value.rgba" :modes="['rgba']" elevation="0" width="206" @update:modelValue="updateColor"></v-color-picker>
              </v-menu>
            </div>
            <a-input class="panel-input" v-model:value="item.value.Hex" :bordered="false" size="small" @focus="inputfocus"  @blur="inputblur" />
            <div style="flex: 0 0 46px">
              <custom-input-number v-model:value="item.value.opacity" :min="0" :max="100" @updateValue="updateOpacity"></custom-input-number>
            </div>
          </div>
        </div>
      </div>
    </div>

  </div>
</template>
<script setup lang="ts">

import { transformColor, transformAplhaHex } from '@/utils/util.js';
import { HEX_REG } from '@/js/constant.ts'
import { ref, onMounted,reactive } from "vue";
//全局
import global from '@/utils/global.ts'
import CustomInputNumber from "@/components/inputNumber.vue";
import {PlusOutlined} from "@ant-design/icons-vue";

let { renderer } = global;
const menu = ref<boolean>(false)
const rgba = ref<string>('')
const Hex = ref<string>('')
const opacity = ref<number>(0)
const cameraOptions = ref<any>([])
let backgroundcolor = reactive<any>({})

const props = defineProps<{
  property:any
}>()
const updateColor = (res:any) => {
  let color:any = transformColor(res);
  updateRendererBG(color)
  backgroundcolor.Hex = color.hex;
  backgroundcolor.opacity = color?.aplha ? parseInt((color.aplha*100).toString()) : 100;
  // setBackgroundcolor()
}
const inputblur = () => {
  if (HEX_REG.test(`#${backgroundcolor.Hex}`)){
    let color
    // hex.value = Hex
    if (backgroundcolor.opacity != 100){
      let aplha_hex = transformAplhaHex(backgroundcolor.opacity)
      color = transformColor(`#${backgroundcolor.Hex}${aplha_hex}`)
    }else {
      color = transformColor(`#${backgroundcolor.Hex}`)
    }
    updateRendererBG(color)
    backgroundcolor.rgba = rgba.value
  }else {
    backgroundcolor.Hex = Hex.value
  }
}

const inputfocus = () => {
  Hex.value = backgroundcolor.Hex
}

const getBackgroundcolor = () => {
  let { list } = props.property;
  return list.find(item => item.englishName === 'backgroundcolor')
}

const updateOpacity = (res) => {
  let { value } = res
  let aplha_hex = transformAplhaHex(value)
  let color = transformColor(`#${backgroundcolor.Hex}${aplha_hex}`)
  updateRendererBG(color)
  backgroundcolor.rgba = rgba.value
}

const updateRendererBG = (color:any) => {
  rgba.value = `rgba(${color.r},${color.g},${color.b},${color?.aplha ? color.aplha : 1})`;
  renderer.setClearColor(`rgb(${color.r},${color.g},${color.b})`, color?.aplha ? color.aplha : 1);
}

const addCameraOptions = (object3d:any) =>{
  cameraOptions.value.push({
    class:'panel-option',
    value:object3d.uuid,
    label:object3d.name
  })
}

const init = () =>{
  backgroundcolor = getBackgroundcolor().value
}

onMounted(() => {
  init()
})
</script>
<style scoped lang="scss">

</style>
<template>
  <div class="scene">
    <div class="panel-header">
      场景
    </div>

    <div class="panel-container no-background-color" v-for="(item,key) in property">
      <div class="panel-lr-item">
        <div class="panel-label">{{ item.name }}</div>
        <div class="panel-input-container" v-if="key == 'viewPort'">
          <a-select
              v-model:value="item.value"
              :options="cameraOptions"
              size="small"
              :bordered="false"
              class="panel-select"
          >
            <template #suffixIcon><DownArrow class="custom-icon"></DownArrow></template>
          </a-select>
        </div>
        <div class="panel-input-container" v-if="key == 'backgroundColor'">
          <div style="flex: 1 1 0">
            <v-menu
                class="open-color-picker"
                v-model="menu"
                :close-on-content-click="false"
                location="bottom"
            >
              <template v-slot:activator="{ props }">
                <div class="color-square" :style="{'--color':rgba}" v-bind="props"></div>
              </template>
              <v-color-picker class="color-picker" v-model="item.value.rgba" :modes="['rgba']" elevation="0" width="206" @update:modelValue="updateColor"></v-color-picker>
            </v-menu>
          </div>
          <a-input class="panel-input" v-model:value="item.value.Hex" :bordered="false" size="small" @blur="inputblur" />
          <div style="flex: 0 0 46px">
            <a-input-number class="panel-input-number" v-model:value="item.value.opacity" @change="numChange" min="0" max="100" :bordered="false" :controls="false" size="small" />
          </div>
        </div>
        <div class="panel-input-container" v-if="key == 'playCamera'">
          <a-select
              v-model:value="item.value"
              :options="cameraOptions"
              size="small"
              :bordered="false"
              class="panel-select"
          >
            <template #suffixIcon><DownArrow class="custom-icon"></DownArrow></template>
          </a-select>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import DownArrow from '@/assets/svg_icon/downArrow.svg?component';
import { transformColor } from '@/utils/util.js';
import { HEX_REG } from '@/js/constant.ts'
import { ref, onMounted } from "vue";
//全局
import global from '@/utils/global.ts'
import { Property } from './scene'
let { renderer } = global;
const menu = ref<boolean>(false)
const rgba = ref<string>("rgba(45,46,50,1)")
const hex = ref<string>("")
const cameraOptions = ref<any>([])


const props = defineProps<{
  property:Property
}>()
const updateColor = (res:any) => {
  let color = transformColor(res);
  let { backgroundColor } = props.property;
  updateRendererBG(color)
  hex.value = color.hex
  backgroundColor.value.Hex = hex.value;
  backgroundColor.value.opacity = color?.aplha ? color.aplha*100 : 100;
}
const inputblur = () => {
  let { backgroundColor } = props.property;
  if (HEX_REG.test(`#${backgroundColor.value.Hex}`)){
    let color
    hex.value = backgroundColor.value.Hex
    if (backgroundColor.value.opacity != 100){
      let aplha_hex = Math.round((backgroundColor.value.opacity / 100) * 255).toString(16).padStart(2, '0')
      color = transformColor(`#${backgroundColor.value.Hex}${aplha_hex}`)
    }else {
      color = transformColor(`#${backgroundColor.value.Hex}`)
    }
    updateRendererBG(color)
    backgroundColor.value.rgba = rgba.value

  }else {
    backgroundColor.value.Hex = hex.value
  }
}

const numChange = (value: number | string) => {
  let { backgroundColor } = props.property;
  let aplha_hex = Math.round((Number(value) / 100) * 255).toString(16).padStart(2, '0')
  let color = transformColor(`#${hex.value}${aplha_hex}`)
  updateRendererBG(color)
  backgroundColor.value.rgba = rgba.value
}

const updateRendererBG = (color:any) => {
  rgba.value = `rgba(${color.r},${color.g},${color.b},${color?.aplha ? color.aplha : 1})`;
  renderer.setClearColor(`rgb(${color.r},${color.g},${color.b})`, color?.aplha ? color.aplha : 1);
}

const addCameraOptions = (object3d:any) =>{
  cameraOptions.value.push({
    value:object3d.uuid,
    label:object3d.name
  })
}

const init = (property) =>{
  let { backgroundColor,viewPort, playCamera } = property;
  viewPort.value = global.camera.uuid
  playCamera.value = global.camera.uuid
  hex.value = backgroundColor.value.Hex
  addCameraOptions(global.camera)
  global.scene.traverse((obj) => {
    if (obj.type == 'PerspectiveCamera'){
      addCameraOptions(obj)
    }
  })
}

onMounted(() => {
  console.log(global.camera)
  init(props.property)
})
</script>
<style scoped lang="scss">

</style>
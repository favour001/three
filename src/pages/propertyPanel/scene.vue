<template>
  <div class="panel-container no-background-color">
    <div class="panel-header">
      场景
    </div>
    <div class="panel-content">
      <div class="panel-item">
        <div class="panel-label">背景颜色</div>
        <div class="panel-input-container">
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
              <v-color-picker class="color-picker" v-model="property.scene.BGColor.rgba" :modes="['rgba']" elevation="0" width="206" @update:modelValue="updateColor"></v-color-picker>
            </v-menu>
          </div>
          <a-input class="panel-input" v-model:value="property.scene.BGColor.Hex" :bordered="false" size="small" @blur="inputblur" />
          <div style="flex: 0 0 46px">
            <a-input-number class="panel-input-number" v-model:value="property.scene.BGColor.opacity" @change="numChange" min="0" max="100" :bordered="false" :controls="false" size="small" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import * as THREE from 'three';
import { transformColor } from '@/utils/util.js';
import { HEX_REG } from '@/js/constant.ts'
import { ref, onMounted } from "vue";
import {mainStore} from "../../../stores/threeState";
import {storeToRefs} from "pinia";
import renderer from "@/three/methods/renderer/renderer.ts";
const store = mainStore()

const { miScene, miRenderer } = storeToRefs(store) as any
const menu = ref<boolean>(false)
const rgba = ref<string>("rgba(45,46,50,1)")
const hex = ref<string>("")
const props = defineProps({
  property: Object
})
const updateColor = (res:any) => {
  let color = transformColor(res);
  let { scene:{BGColor} } = props.property;
  updateRendererBG(color)
  hex.value = color.hex
  BGColor.Hex = hex.value;
  BGColor.opacity = color?.aplha ? color.aplha*100 : 100;
}
const inputblur = () => {
  let { scene:{BGColor} } = props.property;
  if (HEX_REG.test(`#${BGColor.Hex}`)){
    let color
    hex.value = BGColor.Hex
    if (BGColor.opacity != 100){
      let aplha_hex = Math.round((BGColor.opacity / 100) * 255).toString(16).padStart(2, '0')
      color = transformColor(`#${BGColor.Hex}${aplha_hex}`)
    }else {
      color = transformColor(`#${BGColor.Hex}`)
    }
    updateRendererBG(color)
    BGColor.rgba = rgba.value

  }else {
    BGColor.Hex = hex.value
  }
}

const numChange = (value: number | string) => {
  let { scene:{BGColor} } = props.property;
  let aplha_hex = Math.round((Number(value) / 100) * 255).toString(16).padStart(2, '0')
  let color = transformColor(`#${hex.value}${aplha_hex}`)
  updateRendererBG(color)
  BGColor.rgba = rgba.value
}

const updateRendererBG = (color) => {
  rgba.value = `rgba(${color.r},${color.g},${color.b},${color?.aplha ? color.aplha : 1})`;
  miRenderer.value.setClearColor(`rgb(${color.r},${color.g},${color.b})`, color?.aplha ? color.aplha : 1);
}

onMounted(() => {
  let { scene:{BGColor} } = props.property;
  hex.value = BGColor.Hex
  console.log(hex)
})
</script>
<style scoped lang="scss">

</style>
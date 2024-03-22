<template>
  <div class="object3d">
    <action-panel></action-panel>

    <div class="panel-container">
      <div class="panel-header">
        <div class="container">
          <div class="title">{{ property.title }}</div>
        </div>
        <div class="attachment">
          <div class="attachment-container"></div>
          <div class="attachment-container"></div>
        </div>
      </div>
      <div class="item">
        <div class="panel-lr" v-for="(baseitem, basekey) in property.list">
          <div class="panel-lr-label">{{ baseitem.name }}</div>
          <div class="panel-input-container">
            <custom-input-number v-for="(item,index) in baseitem.value" v-model:value="baseitem.value[index]" :parentName="baseitem.englishName" :prefix="index" @updateValue="updateObject3d"></custom-input-number>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import actionPanel from '@/pages/panel/action.vue';
import {onMounted} from "vue";
import CustomInputNumber from "@/components/inputNumber.vue";
import { object3dProperty } from "@/three/attribute/class";
import global from "@/utils/global.ts";
import * as attribut from "@/three/attribute";

const props = defineProps<{
  property:any
}>()

const updateObject3d = (res) => {
  object3dProperty.setValue(global.chooseModel,res)
}
onMounted(() => {
  // console.log(props.property)
})
</script>

<style scoped lang="scss">

</style>
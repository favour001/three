<template>
  <div class="panel-container">
    <div class="panel-container-header">
      基础
    </div>
    <div class="panel-content">

      <div class="panel-lr-item" v-for="(basevalue, basekey) in property">
        <div class="panel-label">{{ basevalue.name }}</div>
        <div class="panel-input-container">
          <custom-input-number v-for="(item,index) in basevalue.XYZ" v-model:value="basevalue.XYZ[index]" :parentName="basekey" :prefix="index" @update:value="updateObject3d"></custom-input-number>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import {onMounted} from "vue";
import CustomInputNumber from "@/components/inputNumber.vue";
import { object3dProperty } from "@/three/attribute/class";
import global from "@/utils/global.ts";
const props = defineProps<{
  property:Object
}>()

const updateObject3d = (res) => {
  object3dProperty.setValue(global.chooseModel,res)
}
onMounted(() => {
  console.log(props.property)
})
</script>

<style scoped lang="scss">

</style>
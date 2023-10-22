<template>
    <div class="right-side box-container">
      <scene-panel :property="property" v-if="property['scene']"></scene-panel>
      <div class="panel-container" v-if="property['base']">
        <div class="panel-content">
          <div class="panel-item" v-for="(basevalue, basekey) in property['base']">
            <div class="panel-label">{{ basekey }}</div>
            <div class="panel-input-container">
              <a-input-number class="panel-input-number" v-for="(item,index) in basevalue" :bordered="false" v-model:value="basevalue[index]" :prefix="index" :controls="false" size="small" />
            </div>
          </div>
        </div>
      </div>
      <div class="panel-container" v-if="property['shape']">
        <div class="panel-header">
          Shape
        </div>
        <div class="panel-content">
          <div class="panel-item" v-for="(oValue, key) in property['shape']">
            <div class="panel-label">{{ key }}</div>
            <div class="panel-input-container">
              <a-input-number class="panel-input-number" v-for="(item,index) in oValue" :bordered="false" v-model:value="oValue[index]" :prefix="index" :controls="false" size="small" />
            </div>
          </div>
        </div>
      </div>
    </div>
</template>
<script setup lang="ts">
import modelProperty from '@/three/modelProperties/index.ts'
import {inject, reactive, watch, onMounted} from "vue";
import scenePanel from '@/pages/propertyPanel/scene.vue';
import baseProperies from "@/three/modelProperties/base.ts";
let globalProperties = inject('globalProperties') as any;

let property = reactive<any>({})


watch(() => globalProperties.selectedModel, (newValue)=>{
  property = {}
  if (newValue?.name){
    let name = newValue.name.split('_')[0];
    property = Object.assign(property,modelProperty[name],{base:modelProperty['base']})
  }else{
    property = {}
  }
},{ deep: true })



onMounted(() => {
  property = Object.assign(property,modelProperty['sceneProperies'])
})
</script>
<style lang="scss">

</style>
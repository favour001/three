<template>
    <div class="right-side box-container">
      <scene-panel :property="property['scene']" v-if="property['scene']"></scene-panel>
      <camera-panel :property="property['camera']" v-if="property['camera']"></camera-panel>
      <div class="panel-container" v-if="property['base']">
        <div class="panel-container-header">
          基础
        </div>
        <div class="panel-content">
          <div class="panel-lr-item" v-for="(basevalue, basekey) in property['base']">
            <div class="panel-label">{{ basevalue.name }}</div>
            <div class="panel-input-container">
              <a-input-number class="panel-input-number" v-for="(item,index) in basevalue.XYZ" :bordered="false" v-model:value="basevalue[index]" :prefix="index" :controls="false" size="small" />
            </div>
          </div>
        </div>
      </div>
      <div class="panel-container" v-if="property['shape']">
        <div class="panel-container-header">
          形状
        </div>
        <div class="panel-content">
          <div class="panel-lr-item" v-for="(oValue, key) in property['shape']">
            <div class="panel-label">{{ oValue.name }}</div>
            <div class="panel-input-container">
              <a-input-number class="panel-input-number" v-for="(item,index) in oValue.XYZ" :bordered="false" v-model:value="oValue[index]" :prefix="index" :controls="false" size="small" />
            </div>
          </div>
        </div>
      </div>
    </div>
</template>
<script setup lang="ts">
import modelProperty from '@/three/modelProperties/index.ts'
import {inject, ref, watch, onMounted} from "vue";
import scenePanel from '@/pages/propertyPanel/scene.vue';
import cameraPanel from '@/pages/propertyPanel/camera.vue';

let globalProperties = inject('globalProperties') as any;

let property = ref<any>({})


watch(() => globalProperties.modelKey, (newValue)=>{
  property.value = {}
  if(JSON.stringify(globalProperties.selectedModel) != '{}'){
    let name = globalProperties.selectedModel.name.split('_')[0];
    property.value = Object.assign(property.value,modelProperty[name],{base:modelProperty['base']})
  }else {
    let obj = {}
    obj[newValue] = modelProperty[newValue]
    property.value = Object.assign(property.value,{...obj})
  }
},{ deep: true })

onMounted(() => {

  property.value = Object.assign(property.value,{scene:modelProperty['scene']})
  console.log(property.value,modelProperty)
})
</script>
<style lang="scss">

</style>
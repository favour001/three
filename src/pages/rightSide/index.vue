<template>
    <div class="right-side box-container">
      <scene-panel :property="propertyObject['scene']" v-if="propertyObject.type == 'object3d'"></scene-panel>
      <camera-panel :property="propertyObject['camera']" v-if="propertyObject['camera']"></camera-panel>
      <object3d-panel :property="propertyObject" v-if="propertyObject.type == 'object3d'"></object3d-panel>
    </div>
</template>
<script setup lang="ts">
// import modelProperty from '@/three/attribute/index.ts'
import {inject, ref, watch, onMounted} from "vue";
import scenePanel from '@/pages/panel/scene.vue';
import cameraPanel from '@/pages/panel/camera.vue';
import object3dPanel from "@/pages/panel/object3d.vue";
import global from "@/utils/global.ts";
import { object3dProperty } from "@/three/attribute/class";

let globalProperties = inject('globalProperties') as any;

let propertyObject = ref<any>({})
let object3d = ref<any>({})

watch(() => globalProperties.objectKey, (newValue)=>{
  console.log(newValue)

  //TODO 可能以后需要优化
  global.scene.traverse((obj) => {
    if (obj.uuid == newValue){
      switch (obj.type){
        case 'renderer':
          break;
        case 'Scene':
          console.log(obj)
          // propertyObject.value = attribute.scene
          // propertyObject.value = sceneProperty.getValue(obj)
          break;
        case 'camera':
          break;
        default:
          propertyObject.value = object3dProperty.getValue(obj)
          break;
      }
    }
  })
},{ deep: true })

onMounted(() => {

  // propertyObject.value = Object.assign(propertyObject.value,{scene:modelProperty['scene']})
  // console.log(property.value,modelProperty)
})
</script>
<style lang="scss">

</style>
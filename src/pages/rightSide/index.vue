<template>
    <div class="right-side box-container">
<!--      <div class="panel-container">-->
<!--        <div class="panel-header" v-if="attribut.default.common.view?.title">-->
<!--          <div class="container">-->
<!--            <div class="title">{{attribut.default.common.view.title}}</div>-->
<!--          </div>-->
<!--          <div class="attachment">-->
<!--            <div class="attachment-container"></div>-->
<!--            <div class="attachment-container"></div>-->
<!--          </div>-->
<!--        </div>-->
<!--        <div class="item" v-for="(item,key) in attribut.default.common.view.list">-->
<!--          <div class="panel-lr">-->
<!--            <div class="panel-lr-label">{{ item.name }}</div>-->
<!--            <div class="panel-input-container">-->
<!--              <a-select-->
<!--                  v-model:value="item.value"-->
<!--                  :options="cameraOptions"-->
<!--                  size="small"-->
<!--                  :bordered="false"-->
<!--                  class="panel-select"-->
<!--              >-->
<!--                <template #suffixIcon><DownArrow class="custom-icon"></DownArrow></template>-->
<!--              </a-select>-->
<!--            </div>-->
<!--          </div>-->
<!--        </div>-->
<!--      </div>-->
      <action-panel :action="actions" v-if="actions"></action-panel>
      <scene-panel :property="propertyObject.view" v-if="propertyObject.type == 'scene'"></scene-panel>
<!--      <camera-panel :property="propertyObject['camera']" v-if="propertyObject['camera']"></camera-panel>-->
      <object3d-panel :property="propertyObject.view" v-if="propertyObject.type == 'object3d'"></object3d-panel>
    </div>
</template>
<script setup lang="ts">
import {ref, onMounted} from "vue";
import scenePanel from '@/pages/panel/scene.vue';
// import cameraPanel from '@/pages/panel/camera.vue';
import actionPanel from '@/pages/panel/action.vue';
import * as action from '@/three/action/index.js'
import object3dPanel from "@/pages/panel/object3d.vue";
import * as attribute from '@/three/attribute/index.ts'
import { object3dProperty, sceneProperty, lightProperty } from "@/three/attribute/class";

import { mainStore } from '@/stores/state.ts'

const store = mainStore()


let propertyObject = ref<any>({})
const actions = ref<any>({})

store.$onAction(
    /**
     * 传入一个字符串参数，指定要订阅的actions中的方法名称
     * 如果不传入字符串参数，$onAction方法将会订阅监听actions中所有的方法
     */
    ({
       name, // myTest.ts这个store中 action函数的名称
       args // action函数参数数组
     }) => {
      if (name == 'setSelectedObject3d'){
        switch (args[0].type){
          case 'renderer':
          case 'Scene':
            actions.value = action['scene']
            propertyObject.value = sceneProperty.getValue(args[0])
            lightProperty.getValue(sceneProperty.view)
              console.log(propertyObject.value )
            break;
          case 'camera':
            break;
          default:
            actions.value = action['object3d']
            propertyObject.value = object3dProperty.getValue(args[0])
            break;
        }
      }
    },
    false // 默认是false，设置为true的时候，组件卸载时，订阅依然有效
)
onMounted(() => {
console.log(attribute)
  // propertyObject.value = Object.assign(propertyObject.value,{scene:modelProperty['scene']})
  // console.log(property.value,modelProperty)
})
</script>
<style lang="scss">

</style>
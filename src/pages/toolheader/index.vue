<template>
  <div class="header box-container">
    <div class="model-list">
      <div class="model-item" v-for="(value,key) in models" @mousedown="mousedown(key)">

        <a-tooltip color="#1f1f1f">
          <template #title>{{ value.name }}</template>
<!--          <v-icon :icon="data.icon" />-->
            <SvgIcon :name="value.icon" size="20" />
        </a-tooltip>
      </div>
    </div>
    <div class="separator"></div>
    <a-config-provider
        :theme="{
          algorithm: theme.darkAlgorithm
    }"
    >
      <a-dropdown placement="bottom" :arrow="{ pointAtCenter: true }">
        <a-button type="text">导入</a-button>
        <template #overlay>
          <a-menu class="import-file-dropdown">
            <a-menu-item>
              <div class="ant-upload ant-upload-select ant-upload-select-text">
                <span class="ant-upload upload-btn">
                  <input type="file" accept=".glb,.gltf" ref="fileUpload" class="file-upload" @change="handleFile">
                  <div>GLTF</div>
                </span>
              </div>
            </a-menu-item>
            <a-menu-item>
              <a href="javascript:;">GLB</a>
            </a-menu-item>
          </a-menu>
        </template>
      </a-dropdown>
    </a-config-provider>
    <div class="separator"></div>
    <div class="model-list">
      <div class="model-item">
        <SvgIcon name="play" size="20" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { inject } from "vue"
import { mainStore } from "@/stores/state.ts";
import * as THREE from 'three';
import models from "@/js/models.ts";
import {addObject3dOfScene, removeModelOfScene, addObject3dOfTree, addFileModelTree, handleTree, removeModelTree} from "@/utils/util.js"
import exportModel from '@/three/export.ts'
import { theme } from 'ant-design-vue';

//全局
import global from '@/utils/global.ts';

//导入GLTF或GLB
import loadGLTFORGLB from '@/three/methods/importGLTF/importGLTF.ts'

import SvgIcon from "@/components/svg-icon.vue";

let { modelTree, removeIndex } = inject('globalProperties') as any;
let globalProperties = inject('globalProperties') as any;
const min:number = 100;
const max:number = 1000;
const store = mainStore()

const randomNumber = (min:number,max:number):number => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
const mousedown = (name:string) => {
  const { camera, scene, transform, container } = global.editor;
  if (!scene || !camera || !container) return;
  let randomnum:number = randomNumber(min,max);

  if (!models[name] || typeof models[name].f !== 'function') return;
  let createModel = new models[name].f()
  if (!createModel || typeof createModel.create !== 'function') return;
  let model = createModel.create(randomnum,THREE)
  model.castShadow = true;
  model.receiveShadow = true;

  var screenPosition = new THREE.Vector3();//三维坐标对象
  let worldPosition = new THREE.Vector3(); //世界坐标对象

  global.selectObject3d?.destroy()

  document.onmousemove = (e:any) => {
    e.preventDefault();
    let { clientX, clientY, target:{nodeName} } = e
    if (nodeName == 'CANVAS'){
      const rectWidth = container.offsetWidth || window.innerWidth;
      const rectHeight = container.offsetHeight || window.innerHeight;
      screenPosition.x = (clientX / rectWidth) * 2 - 1
      screenPosition.y = - (clientY / rectHeight) * 2 + 1
      screenPosition.z = 0.5;

      screenPosition.unproject( camera );
      screenPosition.sub(camera.position).normalize(); // 获取方向向量
      var distance = -camera.position.y / screenPosition.y; // 计算距离
      worldPosition.copy(camera.position).add(screenPosition.multiplyScalar(distance)); // 计算世界坐标

      model.position.set(worldPosition.x, Math.max(0, worldPosition.y), worldPosition.z);
      model.updateMatrix();
      if (!scene.getObjectByName(model.name)){
        scene.add(model)
      }
    }else {
      scene.remove(model);
    }

  }

  document.onmouseup = (e:any) => {
    document.onmousemove = null;
    document.onmouseup = null;

    let { target:{nodeName} } = e
    if (nodeName != 'CANVAS'){
      global.editor.scene.remove(model);
      let { currentIndex } = removeModelOfScene(global.object3Ds,model)
      removeIndex = currentIndex
      removeModelTree(modelTree,removeIndex)
      createModel.reset();
    }else {
      store.setSelectedObject3d(model, global.propertyPlane)
      global.chooseModel = model;
      transform.attach(global.chooseModel)
      addObject3dOfScene(global.object3Ds,model)
      addObject3dOfTree(globalProperties.treeData,model)
    }
    global.selectObject3d?.bind()
  }
}

const handleFile = async (e:any) => {
  const { scene } = global.editor;
  if (!scene) return;
  let file = e.target.files[0];
  if (!file) return;
  //文件
  let model:any = await loadGLTFORGLB(file);
  model.scene.name = file.name
  model.scene.traverse((obj: any) => {
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });
  scene.add(model.scene)

  if (globalProperties.treeData?.[0]?.children) {
    addFileModelTree(globalProperties.treeData[0].children,model.scene)
  }

  addObject3dOfScene(global.object3Ds,model.scene)
}

const derive = (type:string) => {
  const { scene } = global.editor;
  if (scene) exportModel(scene,type)
}

</script>

<style lang="scss">
.header{
  .model-list{
    display: flex;
  }
  .model-item{
    height: 32px;
    padding: 0 7px;
    margin: 0 2px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    -webkit-appearance: none;
    &:hover{
      background-color: rgb(37, 137, 255);
    }
    .v-icon__svg{
      fill: #fff;
    }
  }
}

.file-upload{
  position: absolute;
  width: 100%;
  height: 100%;
  top: 0;
  left: 0;
  outline: none;
  filter: alpha(opacity=0);
  opacity: 0;
}

.import-file-dropdown{
  .ant-dropdown-menu-item{
    padding: 0 !important;
  }
  .ant-upload-select{
    position: relative;
    padding: 5px 12px;
  }
}

</style>
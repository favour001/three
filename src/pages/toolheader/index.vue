<template>
  <div class="header box-container">
    <div class="model-list">
      <div class="model-item" v-for="(value,key) in models" @mousedown="mousedown(key)">

        <a-tooltip color="#1f1f1f">
          <template #title>{{ value.name }}</template>
          <v-icon :icon="value.icon" />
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
        <Play class="custom-icon-16"/>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import Play from '@/assets/svg_icon/play.svg?component'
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

import { renderer } from "@/three/methods";

let { modelTree, removeIndex } = inject('globalProperties') as any;
let globalProperties = inject('globalProperties') as any;
const min:number = 100;
const max:number = 1000;
const store = mainStore()

const randomNumber = (min:number,max:number):number => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

const mousedown = (name:string) => {
  let randomnum:number = randomNumber(min,max);

  let createModel = new models[name].f()
  let model = createModel.create(randomnum,THREE)

  var screenPosition = new THREE.Vector3();//三维坐标对象
  let worldPosition = new THREE.Vector3(); //世界坐标对象

  renderer.destroy()

  document.onmousemove = (e:any) => {
    e.preventDefault();
    let { clientX, clientY, target:{nodeName} } = e
    if (nodeName == 'CANVAS'){
      screenPosition.x = (clientX / window.innerWidth) * 2 - 1
      screenPosition.y = - (clientY / window.innerHeight) * 2 + 1
      screenPosition.z = 0.5;

      screenPosition.unproject( global.camera );
      screenPosition.sub(global.camera.position).normalize(); // 获取方向向量
      var distance = -global.camera.position.y / screenPosition.y; // 计算距离
      worldPosition.copy(global.camera.position).add(screenPosition.multiplyScalar(distance)); // 计算世界坐标

      model.position.set(worldPosition.x, worldPosition.y, worldPosition.z);
      model.updateMatrix();
      if (!global.scene.getObjectByName(name)){
        global.scene.add(model)
      }
    }else {
      global.scene.remove(model);
    }

  }

  document.onmouseup = (e:any) => {
    document.onmousemove = null;
    document.onmouseup = null;

    let { target:{nodeName} } = e
    if (nodeName != 'CANVAS'){
      global.scene.remove(model);
      let { currentIndex } = removeModelOfScene(global.object3Ds,model)
      removeIndex = currentIndex
      removeModelTree(modelTree,removeIndex)
      createModel.reset();
    }else {
      // globalProperties.selectedObject3d = model
      store.setSelectedObject3d(model)
      globalProperties.objectKey = model.uuid
      global.chooseModel = model;
      global.transformControl.attach(global.chooseModel)
      addObject3dOfScene(global.object3Ds,model)
      addObject3dOfTree(globalProperties.treeData,model)
    }
    renderer.bind()
  }
}

const handleFile = async (e:any) => {
  // console.log(e)
  let file = e.target.files[0];
  //文件
  let model:any = await loadGLTFORGLB(file);
  // console.log(model);
  model.scene.name = file.name
  global.scene.add(model.scene)

  addFileModelTree(globalProperties.treeData[0].children,model.scene)

  addObject3dOfScene(global.object3Ds,model.scene)
  // console.log(modelTree)
  // handleTree(treeData[0],modelTree)

}

const derive = (type:string) => {
  exportModel(global.scene,type)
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
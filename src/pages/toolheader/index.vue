<template>
  <div class="header box-container">
    <div class="model-list">
      <div class="model-item" v-for="(value,key) in models" @mousedown="mousedown($event,key)">
        <v-icon :icon="value.icon" size="small" />
      </div>
    </div>

  </div>
</template>

<script setup lang="ts">

import { getCurrentInstance, inject } from "vue"
import { mainStore } from "../../../stores/threeState.ts";
import * as THREE from 'three';
import { storeToRefs } from 'pinia'
import models from "@/js/models.ts";
import { addModelOfScene, removeModelOfScene } from "@/utils/util.js"


const { appContext :
        { config:
            {
              globalProperties:{ modelOfSceneList }
            }
        }
}  = getCurrentInstance() as any
let { modelTree, removeIndex } = inject('globalProperties') as any;

const min:number = 100;
const max:number = 1000;
const store = mainStore()

const { miCamera, miScene } = storeToRefs(store) as any

const randomNumber = (min:number,max:number):number => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

const mousedown = (e:any,name:string) => {
  let randomnum:number = randomNumber(min,max);

  let createModel = new models[name].f()
  let model = createModel.create(randomnum,THREE)


  var screenPosition = new THREE.Vector3();//三维坐标对象
  let worldPosition = new THREE.Vector3(); //世界坐标对象
  let camera = miCamera.value;
  let scene = miScene.value

  store.setFlag(true)

  document.onmousemove = (e:any) => {
    e.preventDefault();
    let { clientX, clientY, target:{nodeName} } = e
    if (nodeName == 'CANVAS'){

      screenPosition.x = (clientX / window.innerWidth) * 2 - 1
      screenPosition.y = - (clientY / window.innerHeight) * 2 + 1
      screenPosition.z = 0.5;

      screenPosition.unproject( camera );
      screenPosition.sub(camera.position).normalize(); // 获取方向向量
      var distance = -camera.position.y / screenPosition.y; // 计算距离
      worldPosition.copy(camera.position).add(screenPosition.multiplyScalar(distance)); // 计算世界坐标
      // console.log(screenPosition)

      model.position.set(worldPosition.x, worldPosition.y, worldPosition.z);
      model.updateMatrix();
      if (!scene.getObjectByName(name)){
        scene.add(model)
      }
    }else {
      scene.remove(model);

    }

  }

  document.onmouseup = (e:any) => {
    document.onmousemove = null;
    document.onmouseup = null;
    console.log(1212)
    store.setFlag(false)
    let { target:{nodeName} } = e
    if (nodeName != 'CANVAS'){
      scene.remove(model);
      let { currentIndex } = removeModelOfScene(modelOfSceneList,model)
      removeIndex = currentIndex
      console.log(currentIndex)
      if (currentIndex > -1) modelTree.splice(removeIndex,1)
      createModel.reset();
    }else {
      addModelOfScene(modelOfSceneList,model)
      modelTree.push(model)
    }
  }
}

</script>

<style lang="scss">
.header{
  .model-list{
    display: flex;
  }
  .model-item{
    height: 32px;
    padding: 0 6px;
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

</style>
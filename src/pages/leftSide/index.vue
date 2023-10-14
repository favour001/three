<template>
  <div class="left-side box-container box-inside">
    <div>
      <div class="item-wrapper" v-for="(value,key) in models">
        <div class="model-item" @mousedown="mousedown($event,key)">
          <div class="model-name">{{ value.name }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { getCurrentInstance } from "vue"
import { mainStore } from "../../../stores/threeState.ts";
import * as THREE from 'three';
import { storeToRefs } from 'pinia'
import models from "@/js/models.ts";
import { addModelOfScene, removeModelOfScene } from "@/utils/util.js"


const { appContext : { config: { globalProperties:{ modelOfSceneList } } } }  = getCurrentInstance() as any


const min:number = 100;
const max:number = 1000;
const store = mainStore()

const { miCamera, miTransform, miScene } = storeToRefs(store) as any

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
    store.setFlag(false)
    let { target:{nodeName} } = e
    if (nodeName != 'CANVAS'){
      scene.remove(model);
      removeModelOfScene(modelOfSceneList,model)
      createModel.reset();
    }else {
      addModelOfScene(modelOfSceneList,model)
    }
  }
}

</script>

<style lang="scss">
.box-inside{
  padding: 12px;
}

.item-wrapper{
  padding-top: 2px;
  padding-bottom: 3px;
}

.model-item{
  //cursor: pointer;
  display: flex;
  align-items: center;
  padding-left: 8px;
  padding-right: 4px;
  width: 100%;
  height: 32px;
  border-radius: 8px;
  background: rgba(255,255,255,.05);
  &:hover{
    background-color: rgba(255,255,255,.09);
  }
}

.model-name{
  color: rgba(255,255,255,.6);
  font-size: 11px;
}
</style>
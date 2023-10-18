<template>
    <div class="right-side box-container">
      <div class="properties-content" v-if="property['base']">
        <div class="properties-item" v-for="(basevalue, basekey) in property['base']">
          <div class="properties-name">{{ basekey }}</div>
          <div class="properties-value">
            <a-input-number class="properties-input" v-for="(item,index) in basevalue" :bordered="false" v-model:value="basevalue[index]" :prefix="index" :controls="false" size="small" />
<!--            <div v-for="(item,index) in basevalue">-->
<!--              {{item}}{{basevalue[index]}}-->
<!--            </div>-->
          </div>
        </div>
      </div>
      <div class="properties-content" v-if="property['shape']">
        <div class="properties-header">
          Shape
        </div>
        <div class="properties-item" v-for="(oValue, key) in property['shape']">
          <div class="properties-name">{{ key }}</div>
          <div class="properties-value">
            <a-input-number class="properties-input" v-for="(item,index) in oValue" :bordered="false" v-model:value="oValue[index]" :prefix="index" :controls="false" size="small" />
          </div>
        </div>
      </div>
    </div>
</template>
<script setup lang="ts">
import modelProperty from '@/three/modelProperties/index.ts'
import {inject, reactive, watch, onMounted } from "vue";
let globalProperties = inject('globalProperties') as any;

let property = reactive<any>({})

watch(() => globalProperties.selectedModel, (newValue)=>{
    console.log(newValue,modelProperty)
  property = {}
  if (newValue?.name){
    let name = newValue.name.split('_')[0];
    property = Object.assign(property,modelProperty[name],{base:modelProperty['base']})
    console.log(property)
  }else{
    property = {}
  }
  console.log(property)
},{ deep: true })
// watch(property, (newValue)=> {
//   console.log(newValue)
// })
onMounted(() => {
  property = Object.assign(property,{base:modelProperty['base']})
})
</script>
<style lang="scss">
  .properties-content{
    padding: 16px 12px;
    &:not(:last-child){
      border-bottom: 1px solid rgba(255, 255, 255, .05);
    }
    &:hover{
      background-color: rgba(255, 255, 255, .03);
    }
    .properties-header{
      display: flex;
      align-items: center;
      gap: 4px;
    }
    .properties-header + .properties-item:not(:empty){
      margin-top: 12px;
    }
    .properties-item{
      display: grid;
      gap: 4px;
      grid-template-columns: 60px calc(100% - 64px);
      align-items: center;
      position: relative;
      padding-top: 2px;
      padding-bottom: 2px;
    }
    .properties-name{
      font-size: 12px;
      color: rgba(255, 255, 255, .6);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      max-width: 60px;
    }
    .properties-value{
      display: flex;
      gap: 4px;
    }
    .properties-input{
      flex-grow: 1;
      flex-shrink: 1;
      position: relative;
      width: 100%;
      color: rgba(255, 255, 255, .8);

      padding: 0;
      font-size: 12px;
      .ant-input-number-prefix{
        position: absolute;
        top: 0;
        display: flex;
        justify-content: center;
        align-items: center;
        user-select: none;
        height: 100%;
        width: 20px;
        color: #2b99ff;
        opacity: .6;
        text-transform: capitalize;
        margin-inline-end: 0;
      }
      .ant-input-number{
        padding-left: 16px;
        padding-right: 4px;
        background-color: rgba(255, 255, 255, .05);
        border-radius: 8px;

        .ant-input-number-input{
          color: rgba(255, 255, 255, .5);
        }
        &:hover{
          background-color: rgba(255, 255, 255, .09);
        }
      }
    }
  }

</style>
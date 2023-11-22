<template>
  <div class="left-side box-container box-inside">
    <div>
      <a-config-provider
          :theme="{
            algorithm: theme.darkAlgorithm
      }">
        <div class="tree-serach">
          <a-input v-model:value="searchValue" placeholder="搜索">
            <template #suffix>
              <a-tooltip title="搜索" @click="search">
                <SearchOutlined />
              </a-tooltip>
            </template>
          </a-input>
        </div>
        <div class="tree">
          <custom-tree :tree-data="globalProperties.treeData" :all-expand="false"
                       :search="keywords"
                       :activeKey="modelKey"
                       @select-model="handleSelectModel"
                       @high-light="handleHighLight"
                       @cancel-high-light="handleCancelHighLight"
          ></custom-tree>
        </div>
      </a-config-provider>
    </div>
  </div>
</template>

<script setup lang="ts">
import { SearchOutlined } from '@ant-design/icons-vue';
import { ref } from "@vue/reactivity";
import { theme } from 'ant-design-vue';
import { inject, watch} from "vue";
import CustomTree from "@/components/tree.vue"
//three的公共方法
import { createLine } from '@/utils/threeUtil.js'
//普通工具
import {getModelAttribute} from "@/utils/util.js";
//全局
import global from '@/utils/global.ts'

import { setProperty } from '@/three/modelProperties/propertyClass/index.ts'

let globalProperties = inject('globalProperties') as any;

const modelKey = ref<string>('');

const searchValue = ref<string>('');

const keywords = ref<string>('');

watch(() => globalProperties.selectedModel, (newValue)=>{
    modelKey.value = JSON.stringify(newValue) != '{}' ? newValue.key : ''
},{ deep: true })

const handleHighLight = (model:any) => {
  let currentModel;

  if (global.scene.getObjectByName('outline')){
    global.clearLine();
  }
  global.scene.traverse((obj) => {
    if (obj.uuid == model.key){
      currentModel = obj;
    }
  })
  if (!currentModel) return
  let { size, center } = getModelAttribute(currentModel);
  global.line = createLine(size,center);
  global.scene.add(global.line)
}

const handleCancelHighLight = () => {
  if (!global.line) return
  global.scene.remove(global.line)
  global.line = null;
}

const handleSelectModel = (model:any) => {
  if (!model) return
  global.transformControl.detach()
  global.scene.traverse((obj) => {
    if (obj.uuid == model.key){
      global.chooseModel = obj;
    }
  })

  globalProperties.selectedModel = {
    name:model.title,
    key:model.key
  };
  setProperty(global.chooseModel);
  global.transformControl.attach(global.chooseModel)
}

const search = () =>{
    // console.log(searchValue.value)
  keywords.value = searchValue.value
}


</script>

<style lang="scss">
.left-side{
  &.box-inside{
    //padding: 12px;
  }

  .item-wrapper{
    padding-top: 2px;
    padding-bottom: 3px;
  }

  .tree-serach{
    padding: 12px 12px 8px 12px;
  }
  .tree{
    height: 373px;
  }
}

</style>
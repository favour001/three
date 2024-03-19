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
        <view class="tree-title">对象树</view>
        <div class="tree">
          <custom-tree :tree-data="globalProperties.treeData" :all-expand="false"
                       :search="keywords"
                       :activeKey="globalProperties.objectKey"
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
import {inject, onMounted, watch} from "vue";
import CustomTree from "@/components/tree.vue"
//three的公共方法
import { createLine } from '@/utils/threeUtil.js'
//普通工具
import {getModelAttribute} from "@/utils/util.js";
//全局
import global from '@/utils/global.ts'

import { property } from '@/three/attribute/class/index.ts'

let globalProperties = inject('globalProperties') as any;

// const modelKey = ref<string>('scene');

const searchValue = ref<string>('');

const keywords = ref<string>('');

// globalProperties.treeData = globalProperties.treeData.concat(globalProperties.regularNodes)

watch(() => globalProperties.selectedModel, (newValue)=>{
  globalProperties.modelKey = JSON.stringify(newValue) != '{}' ? newValue.key : globalProperties.modelKey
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
  console.log(model)
  global.transformControl.detach()
  globalProperties.object3DName = model.key;
  global.scene.traverse((obj) => {
    if (obj.uuid == model.key){
      global.chooseModel = obj;
    }
  })
  console.log(global.scene)
  if (['scene','camera'].includes(model.key)){
    // property.getProperty()
    globalProperties.selectedModel = {}
    globalProperties.modelKey = model.key
    return;
  }

  globalProperties.selectedModel = {
    name:model.title,
    key:model.key
  };
  // setProperty(global.chooseModel);

  global.transformControl.attach(global.chooseModel)
}

const search = () =>{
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
  .tree-title{
    padding: 8px 12px;
    color: var(--color-aplha-9);
  }
}

</style>
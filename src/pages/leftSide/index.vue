<template>
  <div class="left-side box-container box-inside">
    <div>
      <a-config-provider
          :theme="{
            algorithm: theme.darkAlgorithm
      }">
        <div class="tree-serach">
          <a-input placeholder="搜索">
            <template #suffix>
              <a-tooltip title="Extra information">
                <SearchOutlined />
              </a-tooltip>
            </template>
          </a-input>
        </div>
        <div class="tree">
<!--          <custom-tree :tree-data="globalProperties.treeData" :selectedKeys="modelKey" :all-expand="false" @high-light="handleHighLight" @cancel-high-light="handleCancelHighLight" @select-model="handleSelectModel"></custom-tree>-->
          <custom-tree :tree-data="globalProperties.treeData" @select-model="handleSelectModel"></custom-tree>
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
import {getModelSize} from "@/utils/util.js";
//全局
import global from '@/utils/global.ts'

import { setProperty } from '@/three/modelProperties/propertyClass/index.ts'

let globalProperties = inject('globalProperties') as any;

const modelKey = ref<string>('')

// watch(() => globalProperties.modelTree, (newValue)=>{
//
//   treeData.value[0].children = newValue
// },{ deep: true })

watch(() => globalProperties.selectedModel, (newValue)=>{
  modelKey.value = newValue.key
},{ deep: true })

let line:any = null

const handleHighLight = (model:any) => {
  let currentModel = global.modelOfSceneList.filter((item:any) => item.uuid == model.key)[0]
  if (!currentModel) return
  let size = getModelSize(currentModel);
  let { position } = currentModel;
  line = createLine(size,position);
  global.scene.add(line)
}

const handleCancelHighLight = () => {
  if (!line) return
  global.scene.remove(line)
  line = null;
}

const handleSelectModel = (model:any) => {
  if (!model) return
  global.transformControl.detach()
  global.chooseModel = global.modelOfSceneList.filter((item:any) => item.uuid == model.key)[0]
  globalProperties.selectedModel = {
    name:model.title,
    key:model.key
  };
  setProperty(global.chooseModel);
  global.transformControl.attach(global.chooseModel)
}


</script>

<style lang="scss">
.left-side{
  &.box-inside{
    padding: 12px;
  }

  .item-wrapper{
    padding-top: 2px;
    padding-bottom: 3px;
  }

  .tree-serach{
    padding-bottom: 8px;
  }
}

</style>
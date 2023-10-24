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
          <custom-tree :tree-data="treeData" @high-light="handleHighLight" @cancel-high-light="handleCancelHighLight" @select-model="handleSelectModel"></custom-tree>
        </div>
      </a-config-provider>
    </div>
  </div>
</template>

<script setup lang="ts">
import { SearchOutlined } from '@ant-design/icons-vue';
import { ref } from "@vue/reactivity";
import { TreeProps, theme } from 'ant-design-vue';
import {getCurrentInstance, inject, watch} from "vue";
import CustomTree from "@/components/tree.vue"
//three的公共方法
import { createLine } from '@/utils/threeUtil.js'
//普通工具
import {getModelSize} from "@/utils/util.js";
import {mainStore} from "../../../stores/threeState.ts";
import {storeToRefs} from "pinia";
const store = mainStore()

const { Scene } = storeToRefs(store) as any
const { appContext :
    { config:
        {
          globalProperties:{ modelOfSceneList }
        }
    }
}  = getCurrentInstance() as any
let globalProperties = inject('globalProperties') as any;
const treeData = ref<TreeProps['treeData']>([
  {
    title: '场景',
    key: 'scene'
  }
]);
watch(() => globalProperties.modelTree, (newValue)=>{
  treeData.value[0].children = newValue
},{ deep: true })

let line:any = null

const handleHighLight = (model:any) => {
  let currentModel = modelOfSceneList.filter((item:any) => item.uuid == model.key)[0]
  let size = getModelSize(currentModel);
  let { position } = currentModel;
  line = createLine(size,position);
  Scene.value.add(line)
}

const handleCancelHighLight = () => {
  if (!line) return
  Scene.value.remove(line)
  line = null;
}

const handleSelectModel = (model:any) => {
  let currentModel = modelOfSceneList.filter((item:any) => item.uuid == model.key)[0]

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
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
          <a-tree
              :show-line="showLine"
              :tree-data="treeData"
              defaultExpandAll
              @select="onSelect"
          >
            <template #icon><carry-out-outlined /></template>
          </a-tree>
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
const showLine = ref<boolean>(false);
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
    key: 'sence',
    children:[]
  }
]);
watch(() => globalProperties.modelTree, (newValue)=>{
  console.log(newValue,treeData)
  treeData.value[0].children = newValue
},{ deep: true })


const onSelect: TreeProps['onSelect'] = (selectedKeys, info) => {
  console.log('selected', selectedKeys, info);
  console.log(modelOfSceneList)
};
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
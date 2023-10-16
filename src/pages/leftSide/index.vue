<template>
  <div class="left-side box-container box-inside">
    <v-text-field
        :loading="loading"
        density="compact"
        variant="solo"
        label="Search"
        :append-inner-icon="mdiMagnify"
        single-line
        persistent-hint
        hide-details
        @click:append-inner="onClick"
    ></v-text-field>
    <div>
      <a-tree
          :show-line="showLine"
          :show-icon="showIcon"
          :default-expanded-keys="['0-0-0']"
          :tree-data="treeData"
          @select="onSelect"
      >
        <template #icon><carry-out-outlined /></template>
        <template #title="{ dataRef }">
          <template v-if="dataRef.key === '0-0-0-1'">
            <div>multiple line title</div>
            <div>multiple line title</div>
          </template>
          <template v-else>{{ dataRef.title }}</template>
        </template>
        <template #switcherIcon="{ dataRef, defaultIcon }">
          <SmileTwoTone v-if="dataRef.key === '0-0-2'" />
          <component :is="defaultIcon" v-else />
        </template>
      </a-tree>
    </div>
  </div>
</template>

<script setup lang="ts">
import { mdiMagnify } from '@mdi/js'
import {ref} from "@vue/reactivity";
import type { TreeProps } from 'ant-design-vue';
const loading = ref(false);
const onClick = () => {

}
const showLine = ref<boolean>(true);
const showIcon = ref<boolean>(false);
const treeData = ref<TreeProps['treeData']>([
  {
    title: 'parent 1',
    key: '0-0',
    children: [
      {
        title: 'parent 1-0',
        key: '0-0-0',
        children: [
          { title: 'leaf', key: '0-0-0-0' },
          {
            key: '0-0-0-1',
          },
          { title: 'leaf', key: '0-0-0-2' },
        ],
      },
      {
        title: 'parent 1-1',
        key: '0-0-1',
        children: [{ title: 'leaf', key: '0-0-1-0' }],
      },
      {
        title: 'parent 1-2',
        key: '0-0-2',
        children: [
          { title: 'leaf 1', key: '0-0-2-0' },
          {
            title: 'leaf 2',
            key: '0-0-2-1',
          },
        ],
      },
    ],
  },
  {
    title: 'parent 2',
    key: '0-1',
    children: [
      {
        title: 'parent 2-0',
        key: '0-1-0',
        children: [
          { title: 'leaf', key: '0-1-0-0' },
          { title: 'leaf', key: '0-1-0-1' },
        ],
      },
    ],
  },
]);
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
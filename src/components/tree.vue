<template>
  <div class="custom-tree">
    <template v-for="item in navList" :key="item.key">
      <div class="tree-node" :class="{'active':item.active,'tree-switcher_close':item.expand}" @mouseenter="highLight(item)" @mouseleave="cancelHighLight" v-if="item.show">
        <div class="tree-indent">
          <div className="tree-indent-unit" v-for="n in item.deep" :key="n"></div>
        </div>
        <div class="tree-level-icon" @click="expand(item)">
          <CaretDownOutlined v-if="item.ishasChild" />
          <FileOutlined v-if="!item.ishasChild" />
        </div>
        <div class="tree-title" @click="selectModel(item)">
          <span>{{item.title}}</span>
        </div>
      </div>
    </template>

  </div>
</template>
<script setup lang="ts">
import {
  CaretDownOutlined,
  FileOutlined
} from '@ant-design/icons-vue';
import {reactive, ref, watch, watchEffect} from "vue";

const emit = defineEmits(['high-light','cancel-high-light','select-model','expand'])

const props = defineProps({
  treeData:{
    type:Array,
    default:() => []
  },
  selectedKeys:{
    type:String,
    default:''
  },
  allExpand:{
    type:Boolean,
    default:true
  }
})

const navList = ref<any>([])
const deep = ref<Number>(0)
const selectedModel = ref<any>()
const parentChildMap = ref<any>()

const tree = reactive<any>({
  treeChildList:[],
  parentNode:{}
})

const flatTreeData = (tree:any,parentKey?:string) => {
  tree.forEach((item:any) => {
    if (!parentKey) deep.value = 0
    let obj = {}
    obj = parentKey ? {
      title:item.title,
      key:item.key,
      deep:deep.value,
      parentKey,
      ishasChild: !!item?.children,
      active:false,
      show:true,
      expand:true
    } : {
      title:item.title,
      key:item.key,
      deep:deep.value,
      ishasChild: !!item?.children,
      active:false,
      show:true,
      expand:true
    }
    navList.value.push(obj)

    if(item?.children && item.children.length) {
      deep.value++
      flatTreeData(item.children,item.key)
    }
  })
}

const highLight = (model:any) => {
  if (model.key == 'scene') return
  if (model.active) return;
  emit('high-light',model)
}

const cancelHighLight = () => {
  emit('cancel-high-light')
}

const selectModel = (model:any) => {
  if (model.key == 'scene') return
  emit('select-model',model)
}

const expand = (model:any) => {
  if (!model.ishasChild) return
  model.expand = !model.expand
  tree.treeChildList = []
  findChildNode(model)
  tree.treeChildList.forEach((childItem:any) => {
    if (model.expand){
      tree.parentNode = findParentNode(childItem)
      if (tree.parentNode.expand){
        childItem.show = true
      }
    }else {
      childItem.show = false
    }
  })
}

const findChildNode = (node) => {
  navList.value.forEach((item:any) => {
    if (item.parentKey == node.key){
      if (item.ishasChild){
        findChildNode(item)
      }
      tree.treeChildList.push(item)
    }
  })
}

const findParentNode = (node) => {
  return navList.value.filter((item:any) => item.key == node.parentKey)[0];
}


watch(()=>props.treeData,(newValue,oldValue)=>{
  navList.value = []

  flatTreeData(newValue)
  console.log(newValue,navList)
},{immediate:true,deep:true})

watchEffect(() => {
  const keys = props.selectedKeys
  if (selectedModel.value) selectedModel.value.active = false;
  let model = navList.value.filter((item:any) => item.key == keys)[0];
  if (model){
    model.active = true
    selectedModel.value = model
  }
})

</script>
<style lang="scss">
.custom-tree{
  font-size: 14px;
  color: var(--color-aplha-85);
}
.tree-level-icon{
  display: flex;
  width: 24px;
  height: 100%;
  justify-content: center;
  align-content: center;
}
.tree-indent-unit{
  position: relative;
  width: 24px;
  height: 100%;
  display: inline-block;
  &:before{
    position: absolute;
    top: 0;
    inset-inline-end: 12px;
    bottom: -4px;
    border-inline-end: 1px solid var(--color-aplha-3);
    content: "";
  }
}

.tree-indent{
  height: 100%;
}
.tree-node{
  display: flex;
  align-items: flex-start;
  position: relative;
  cursor: pointer;
  padding: 0 0 4px 0;
  height: 28px;
  &:before,&:after{
    position: absolute;
    top: 0;
    inset-inline-end: 0;
    bottom: 4px;
    inset-inline-start: 0;
    border-radius: 6px;
    transition: background-color 0.2s;
    content: "";
    pointer-events: none;
  }
  &:after{
    display: none;
  }
  &:hover{
    &:before{
      background-color: var(--color-aplha-08);
    }
  }
  .tree-level-icon{
    font-size: 11px;
    text-align: center;
    svg{
      transition: transform 0.3s;
    }
  }
  &.active{
    &:after{
      display: block;
      background-color: rgb(43, 153, 255);
      z-index: -1;
    }
    &:before{
      display: none;
    }
  }
  &.tree-switcher_close{
    .tree-level-icon .anticon-caret-down svg{
      transform: rotate(-90deg);
    }
  }
}

.tree-title{
  height: 100%;
  padding: 0 4px;
  display: flex;
  align-items: center;
}
</style>
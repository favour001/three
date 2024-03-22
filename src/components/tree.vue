<template>
  <div class="tree-root">
    <div class="custom-tree" data-radix-scroll-area-viewport>
      <template v-for="item in tree.treeNodeList" :key="item.key" v-if="!search">
        <div class="tree-node" :class="{'tree-switcher_close':!item.expand,'active':item.active}" @mouseenter="highLight(item)" @mouseleave="cancelHighLight" v-if="item.show">
          <div class="tree-indent">
            <div class="tree-indent-unit" v-for="n in item.deep" :key="n"></div>
          </div>
          <button class="tree-level-icon" :class="{'hover':item.hasChild}" @click="expand(item)">
              <DownArrow class="tree-icon" v-if="item.hasChild"></DownArrow>
          </button>
          <div class="tree-custom-icon">
              <Cube class="tree-icon"></Cube>
          </div>
          <div class="tree-title" @click="selectModel(item)">
            <span>{{item.title}}</span>
          </div>
        </div>
      </template>
      <template v-for="(item,index) in tree.treeNodeList" :key="item.key" v-if="search">
        <div class="tree-node" :class="{'tree-switcher_close':!item.expand,'active':item.active}" @mouseenter="highLight(item)" @mouseleave="cancelHighLight">
          <div class="tree-indent">
            <div class="tree-indent-unit" v-if="index != 0"></div>
          </div>
          <div class="tree-level-icon" @click="expand(item)">
              <DownArrow class="tree-icon" v-if="index == 0"></DownArrow>
          </div>
          <div class="tree-custom-icon">
              <Cube class="tree-icon"></Cube>
          </div>
          <div class="tree-title" @click="selectModel(item)">
            <span>{{item.title}}</span>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>
<script setup lang="ts">
import Cube from '@/assets/svg_icon/cube.svg?component'
import DownArrow from '@/assets/svg_icon/downArrow.svg?component'
import {onMounted, reactive, ref, watch, watchEffect} from "vue";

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
  },
  search:{
    type:String,
    default:''
  },
  activeKey:{
    type:String,
    default:''
  }
})

const navList = ref<any>([])
const deep = ref<number>(0)
const selectedModel = ref<any>()
const tree = reactive<any>({
  treeChildList:[],
  parentNode:{},
  treeNodeList:[]
})

const flatTreeData = (tree:any,parentKey?:string,parentDeep?:number) => {
  let deeplevel:number = deep.value
  if (parentDeep) deeplevel = parentDeep
  deeplevel++
  if (!parentKey) deeplevel = 0
  tree.forEach((item:any) => {
    let show = showStatus(deeplevel);
    let expand = expandStatus(deeplevel);
    let obj = {}
    obj =  {
      title:item.title ? item.title : item.key,
      key:item.key,
      deep:deeplevel,
      hasChild: !!item?.children && item.children.length > 0,
      active:false,
      show:show,
      expand:expand
    }
    if(parentKey){
      obj['parentKey'] = parentKey
    }
    navList.value.push(obj)

    if(item?.children && item.children.length) {
      // childDeep.value = deep.value;
      flatTreeData(item.children,item.key,deeplevel)
    }
  })
}

const showStatus = (deep:number) => {
  let res = false
  if (props.allExpand){
    res = true
  }else {
    res = deep < 2
  }
  return res;
}

const expandStatus = (deep:number) => {
  let res = false
  if (props.allExpand){
    res = true
  }else {
    res = deep < 1
  }
  return res;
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
  // if (model.key == 'scene') return
  cancalTreeAllActive()
  model.active = true;
  emit('select-model',model)
}

const expand = (model:any) => {
  if (!model.hasChild) return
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
  tree.treeNodeList.forEach((item:any) => {
    if (item.parentKey == node.key){
      if (item.hasChild){
        findChildNode(item)
      }
      tree.treeChildList.push(item)
    }
  })
}

const findParentNode = (node) => {
  return tree.treeNodeList.filter((item:any) => item.key == node.parentKey)[0];
}

const cancalTreeAllActive = () => {
  tree.treeNodeList.forEach((item:any) => {
    item.active = false;
  })
}

watch(()=>props.treeData,(newValue)=>{
  navList.value = []
  flatTreeData(newValue)
  tree.treeNodeList = navList.value;
},{immediate:true,deep:true})

watch(()=>props.search,(newValue)=>{
  if (newValue){
    tree.treeNodeList = [navList.value[0]];
    let reg = new RegExp(newValue);
    navList.value.forEach(item => {
      if (reg.test(item.title)){
        tree.treeNodeList.push(item)
      }
    })
  }else {
    tree.treeNodeList = navList.value;
  }
},{immediate:true,deep:true})

watch(() => props.activeKey, (newValue) => {
  cancalTreeAllActive();
  if (!tree.treeNodeList.length) return;
  if (!newValue) return;
  let treeItem = tree.treeNodeList.filter(item => item.key == newValue)[0];
  if(treeItem) treeItem.active = true;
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

onMounted(()=> {

})

</script>
<style lang="scss">
.tree-root{
  width: 100%;
  height: 100%;
}
.custom-tree{
  overflow: auto;
  width: 100%;
  height: 100%;
  max-height: 373px;
  font-size: 12px;
  color: var(--color-aplha-85);
}
.tree-level-icon{
  padding: 0px 4px;
  width: 20px;
  height: 100%;
  &.hover{
    &:hover{
      background-color: rgba(211,237,248,0.11);
    }
  }
  .tree-icon{
    font-size: 12px;
  }
}
.tree-indent-unit{
  position: relative;
  width: 8px;
  height: 100%;
  display: inline-block;
  //&:before{
  //  position: absolute;
  //  top: 0;
  //  inset-inline-end: 12px;
  //  bottom: -4px;
  //  border-inline-end: 1px solid var(--color-aplha-3);
  //  content: "";
  //}
}

.tree-indent{
  height: 100%;
  display: flex;
}
.tree-node{
  display: flex;
  align-items: center;
  position: relative;
  height: 24px;
  &:before,&:after{
    position: absolute;
    top: 0;
    inset-inline-end: 0;
    bottom: 0;
    inset-inline-start: 0;
    transition: background-color 0.2s;
    content: "";
    pointer-events: none;
  }
  &:hover{
    &:before{
      background-color: var(--color-aplha-08);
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

  .tree-level-icon{
    margin-left: 4px;
    svg{
      transition: transform 0.3s;
    }
  }
  &.tree-switcher_close{
    .tree-level-icon .tree-icon{
      transform: rotate(-90deg);
    }
  }
}

.tree-custom-icon{
  width: 18px;
  height: 18px;
  .tree-icon{
    font-size: 18px;
  }
}

.tree-icon{
  cursor: pointer;
  path{
    fill: var(--color-aplha-85);
  }
}


.tree-title{
  width: 100%;
  height: 100%;
  padding: 0 4px;
  display: flex;
  align-items: center;
  white-space: nowrap;
  position: relative;
  cursor: pointer;
}
</style>
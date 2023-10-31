<template>
  <div class="custom-tree">
    <template v-for="item in tree" :key="item.key">
      <div class="tree-node">
        <div class="tree-node-info" :class="{'active':item.active,'tree-switcher_close':!item.expand}">
          <div class="tree-level-icon"  @click="expand(item)">
            <caretDownOutlined v-if="item.children && item.children.length" />
            <FileOutlined v-if="!(item.children && item.children.length)" />
          </div>
          <div class="tree-title">
            <span>{{item.title}}</span>
          </div>
        </div>
        <div class="tree-child" v-if="item.children && item.children.length">
            <custom-tree :tree-data="item.children"></custom-tree>
        </div>
      </div>
    </template>

<!--    <template v-for="item in navList" :key="item.key">-->
<!--      <div class="tree-node" :class="{'active':item.active,'tree-switcher_close':!item.expand}" @mouseenter="highLight(item)" @mouseleave="cancelHighLight" v-if="item.show">-->
<!--        <div class="tree-indent">-->
<!--          <div className="tree-indent-unit" v-for="n in item.deep" :key="n"></div>-->
<!--        </div>-->
<!--        <div class="tree-level-icon" @click="expand(item)">-->
<!--          <CaretDownOutlined v-if="item.ishasChild" />-->
<!--          <FileOutlined v-if="!item.ishasChild" />-->
<!--        </div>-->
<!--        <div class="tree-title" @click="selectModel(item)">-->
<!--          <span>{{item.title}}</span>-->
<!--        </div>-->
<!--      </div>-->
<!--    </template>-->

  </div>
</template>
<script lang="ts">
import {defineComponent, reactive, watch, onUpdated, shallowRef, onBeforeUpdate} from "vue";
import { CaretDownOutlined, FileOutlined } from '@ant-design/icons-vue';


export default defineComponent({

  name:'CustomTree',
  props:{
    treeData:Array<any>
  },
  components:{
    CaretDownOutlined,
    FileOutlined
  },
  setup(props){

    const treeNodeStatus = reactive({
      show:true,
      expand:true
    })

    const tree = shallowRef([])

    console.log(props)
    const expand = (model:any) => {
      if (!model.ishasChild) return
      // model.expand = !model.expand
      // let childs  = navList.value.filter((item:any) => item.parentKey == model.key)
      // console.log(childs,navList.value)
      // childs.forEach((childItem:any) => {
      //   childItem.show = !childItem.show
      // })
      // console.log(childs)
    }

    // const handleTreeData = (treeData:any) => {
    //   let _tree = JSON.parse(treeData)
    //   // console.log(_tree)
    //   function recursion(_treeData:any,parentKey?:string){
    //     console.log(1)
    //     _treeData.forEach(item => {
    //       item.show = treeNodeStatus.show;
    //       if (parentKey) item.parentKey = parentKey
    //       item.active = false
    //       if (item?.children && item.children.length){
    //         item.expand = treeNodeStatus.expand;
    //         recursion(item.children,item.key)
    //       }
    //     })
    //   }
    //   recursion(_tree)
    //   tree.value = _tree;
    //   console.log(tree.value)
    //
    // }

    watch(()=>props.treeData,(newValue,oldValue)=>{
      // tree.value = []
      // let _tree = JSON.stringify(newValue)
      // deep.value = 0
      // handleTreeData(JSON.stringify(newValue))
      // console.log(_tree)
    },{deep:true})
    //
    // onBeforeUpdate(() => {
    //   console.log(1)
    //   handleTreeData(props.treeData)
    // })
    return {
      tree,
      treeNodeStatus,
      expand
    }
  }
})


// const emit = defineEmits(['high-light','cancel-high-light','select-model','expand'])
//
// const props = defineProps({
//   treeData:{
//     type:Array,
//     default:() => []
//   },
//   selectedKeys:{
//     type:String,
//     default:''
//   },
//   allExpand:{
//     type:Boolean,
//     default:true
//   }
// })

// const navList = ref<any>([])
// const deep = ref<Number>(0)
// const sameLevel = ref<boolean>(false)
// const selectedModel = ref<any>()


// const flatTreeData = (tree:any,parentKey?:string) => {
//   console.log(tree)
//   tree.forEach((item:any) => {
//     if (!parentKey) deep.value = 0
//     let obj = {}
//     let show = true
//     let expand = false
//     if (props.allExpand){
//       show = true
//       expand = true
//     }else {
//       if (deep.value == 0) {
//         expand = true
//       }
//       if (deep.value < 2){
//         show = true
//       }else {
//         show = false
//         expand = false
//       }
//     }
//     obj = parentKey ? {
//       title:item.title,
//       key:item.key,
//       deep:deep.value,
//       parentKey,
//       ishasChild: !!item?.children,
//       active:false,
//       show:show
//     } : {
//       title:item.title,
//       key:item.key,
//       deep:deep.value,
//       ishasChild: !!item?.children,
//       active:false,
//       show: show,
//       expand:expand
//     }
//     navList.value.push(obj)
//
//     if(item?.children && item.children.length) {
//       deep.value++
//       flatTreeData(item.children,item.key)
//     }
//   })
// }

// const highLight = (model:any) => {
//   if (model.key == 'scene') return
//   if (model.active) return;
//   emit('high-light',model)
// }
//
// const cancelHighLight = () => {
//   emit('cancel-high-light')
// }
//
// const selectModel = (model:any) => {
//   if (model.key == 'scene') return
//   emit('select-model',model)
// }
//


// const


// watch(()=>props.treeData,(newValue,oldValue)=>{
//   navList.value = []
//   deep.value = 0
//   flatTreeData(newValue)
//   console.log(navList.value,newValue)
// },{immediate:true,deep:true})

// watchEffect(() => {
//   const keys = props.selectedKeys
//   if (selectedModel.value) selectedModel.value.active = false;
//   let model = navList.value.filter((item:any) => item.key == keys)[0];
//   if (model){
//     model.active = true
//     selectedModel.value = model
//   }
// })

</script>
<style lang="scss">
.custom-tree{
  //overflow: auto;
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

//.tree-node-info{
//
//}

.tree-node-info{
  display: flex;
  align-items: flex-start;
  flex-wrap: nowrap;
  position: relative;
  cursor: pointer;
  padding: 0 0 4px 0;
  height: 28px;
  //&:before,&:after{
  //  position: absolute;
  //  top: 0;
  //  inset-inline-end: 0;
  //  bottom: 4px;
  //  inset-inline-start: 0;
  //  border-radius: 6px;
  //  transition: background-color 0.2s;
  //  content: "";
  //  pointer-events: none;
  //}
  //&:after{
  //  display: none;
  //}
  //&:hover{
  //  &:before{
  //    background-color: var(--color-aplha-08);
  //  }
  //}
  //.tree-level-icon{
  //  font-size: 11px;
  //  text-align: center;
  //  svg{
  //    transition: transform 0.3s;
  //  }
  //}
  //&.active{
  //  &:after{
  //    display: block;
  //    background-color: rgb(43, 153, 255);
  //    z-index: -1;
  //  }
  //  &:before{
  //    display: none;
  //  }
  //}
  //&.tree-switcher_close{
  //  .tree-level-icon svg{
  //    transform: rotate(-90deg);
  //  }
  //}
}

.tree-child{
  margin-left: 24px;
}

.tree-title{
  height: 100%;
  padding: 0 4px;
  display: flex;
  align-items: center;
}
</style>
<template>
  <Teleport to="body">
    <div ref="modelRef" class="dialog" v-show="visible">
      <div class="dialog-header">
        <div class="dialog-title">{{title}}</div>
        <a-button class="dialog-close" type="link" @click="modelHide">
          <template #icon>
            <CloseOutlined class="ant-icon-11"/>
          </template>
        </a-button>
      </div>
      <div class="dialog-body">
        <slot></slot>
      </div>
    </div>
  </Teleport>
</template>
<script setup lang="ts">
import {
  CloseOutlined, PlusOutlined
} from '@ant-design/icons-vue';
import { ref, onMounted } from 'vue'
const props = defineProps({
  title:{
    type:String,
    default:"弹窗标题"
  }
})
const visible = ref(false)
const modelRef = ref()
//
// watch(()=>props.visible,(newValue)=>{
//   modelShow.value = newValue
// })

const modelShow = () => {
  visible.value = true;
}

const modelHide = () => {
  visible.value = false;
}

defineExpose({modelShow})

onMounted(() => {

})
</script>
<style scoped lang="scss">

.dialog{
  position: absolute;
  top: 200px;
  right: 256px;
  width: 250px;
  box-shadow: 0 0 0 1px var(--color-aplha-05);
  background: rgba(18, 19, 22, .95);
  backdrop-filter: blur(32px);
  border-radius: 16px;
  overflow: hidden;
}
.dialog-header{
  display: grid;
  gap: 8px;
  grid-template-columns: 1fr 0fr;
  align-items: center;
  padding: 0 16px;
  height: 40px;
  color: rgba(255, 255, 255, .8);
  border-bottom: 1px solid var(--color-aplha-05);
}
.dialog-close{
  width: 16px;
  height: 16px;
  line-height: 16px;
  padding: 0;
  border: 0;
  color: #fff;
  opacity: .4;
  &:hover{
    opacity: .6;
    color: #fff;
  }
}
</style>
<template>
  <div class="upload">
    <label class="upload-container">
      <div class="image-container">
        <img :src="image ? image : checkboardDefault" class="image" alt="Texture preview">
      </div>
      <div class="image-text" v-if="!loading">
        上传图片
      </div>
      <div class="upload-loading" v-if="loading">
        <a-spin size="large" />
      </div>
      <input ref="uploadInput" class="upload-file" type="file" :disabled="loading" :accept="accept" @change="onUpload">
    </label>
  </div>
</template>
<script setup lang="ts">
import {nextTick, onMounted, ref, watch} from 'vue'
import checkboardDefault from '@/assets/image/texture_checkboard_default.png';
const props = defineProps({
  accept:String,
  value:String,
  loading:Boolean
})
const inputValue = ref();
const emit = defineEmits(['updateValue']);
interface FileType {
  name?: string // 文件名
  url: any // 文件地址
  [propName: string]: any // 添加一个字符串索引签名，用于包含带有任意数量的其他属性
}
const image = ref();
const loading = ref(props.loading)

watch(props,(newVal,oldVal)=>{
  image.value = newVal.value
  loading.value = newVal.loading
})
const uploadInput = ref();

const updateValue = () => {
  emit('updateValue', inputValue.value);
}
const onUpload = (e:any) => {
  if (loading.value) return
  const files = e.target.files;
  if (files?.length){
    uploadFile(files)
    // input的change事件默认保存上一次input的value值，同一value值(根据文件路径判断)在上传时不重新加载
    uploadInput.value.value = '';
  }
}
const uploadFile = (file) => {
  console.log(file)
  base64Upload(file[0])

}

const base64Upload = (file) => {
  var reader = new FileReader();
  reader.readAsDataURL(file);
  //读取开始
  reader.onloadstart = () => {
    loading.value = true
  }
  //读取中止
  reader.onabort = () => {

  }
  //读取错误
  reader.onerror = () => {

  }
  //读取完成
  reader.onprogress = () => {

  }
  //读取成功时
  reader.onload = (e) => {
    inputValue.value = e.target.result
    updateValue()
  }
}
onMounted(() => {
  console.log(props.value)
})
</script>
<style scoped lang="scss">
.upload{
  .upload-container{
    position: relative;
    display: inline-block;
    padding: 0;
    width: 100%;
    height: 100%;
    border-radius: var(--radius-1);
    line-height: 1rem;
    background: var(--color-foreground-elevation-3);
    box-shadow: var(--box-shadow-highlight-soft);
    color: var(--color-white-060);
    text-align: center;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
.image-container{
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
}
.image{
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center center;
  border-radius: var(--radius-1);
}
.image-text{
  position: absolute;
  left: 50%;
  bottom: 50%;
  padding: 12px;
  box-shadow: inset 0 0 0 1px var(--color-aplha-1);
  color: var(--color-aplha-6);
  background: rgba(26, 26, 26, .6);
  border-radius: var(--radius-1);
  transform: translate(-50%, 50%);
  &:after{
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    -webkit-backdrop-filter: blur(8px);
    backdrop-filter: blur(8px);
    border-radius: var(--radius-1);
    z-index: -1;
  }
}
.upload-file{
  position: absolute;
  border: 0px;
  width: 1px;
  height: 1px;
  padding: 0px;
  margin: -1px;
  overflow: hidden;
  clip: rect(0px, 0px, 0px, 0px);
  white-space: nowrap;
  overflow-wrap: normal;
}
.upload-loading{
  position: absolute;
  z-index: 9999;
  left: 0;
  top: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: rgba(0,0,0,0.5);
  pointer-events:none;
}
</style>
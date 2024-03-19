<template>
  <div class="custom-input-number">
    <div class="custom-input-label">
      <div ref="label" class="drag-label" @mousedown="mousedown">{{prefix}}</div>
    </div>
    <input type="text" ref="inputnumber" v-model="inputValue" @click="onclick" @blur="onBlur" @keydown.down="decrease" @keydown.up="increase" class="custom-input" @input="handleInputChange"/>
  </div>
</template>
<script setup lang="ts">
import {ref, onMounted} from 'vue'

const props = defineProps({
  prefix: String,
  value: null,
  parentName:String
});
const emit = defineEmits(['update:value']);
const inputValue = ref(props.value)
const label = ref()
const inputnumber = ref()
let startX,lastX,isFocused = false,isSelected = false;

const updateValue = () => {
  emit('update:value', { parentName:props.parentName, prefix:props.prefix, value: Number(inputValue.value)});
}
const throttle = (callback, time) => {
  let timer,
      firstTime;

  return function(...res) {
    const _this = this;

    // 第一次调用直接执行即可
    if (firstTime) {
      callback.apply(_this, res);
      return firstTime = false;
    };

    if (timer) return;

    timer = setTimeout(() => {
      clearTimeout(timer);
      timer = null;
      callback.apply(_this, res);
    }, time || 500)
  }
}

const changeInputValue = (lastX,currentX) => {
  return inputValue.value + (lastX - currentX)
}


const handleInputValue = throttle((event) => {
  let { clientX } = event;
  const currentX = clientX;
  inputValue.value = changeInputValue(lastX ? lastX : startX,currentX)
  updateValue()
  lastX = currentX
},100)

const mousedown = (event) => {
  let { clientX } = event;
  startX = clientX
  document.onmousemove = handleInputValue
  document.onmouseup = (event) => {
    lastX = null
    document.onmousemove = null
  }
}

const onclick = (event) => {
  if (!isFocused){
    inputnumber.value.select()
    isSelected = true
  }else if (isSelected){
    inputnumber.value.setSelectionRange(0, 0)
    isSelected = false
  }
  isFocused = true
}



const onBlur = () => {
  isFocused = false
}

function increase() {
  inputValue.value++;
  updateValue()
}

function decrease() {
  inputValue.value--;
  updateValue()
}

const handleInputChange = (event) => {
  const value = event.target.value;
  const numericValue = value.replace(/[^0-9.]/g, '');
  if (numericValue !== value) {
    inputValue.value = numericValue;
  }
  updateValue()
}

</script>
<style scoped lang="scss">
.custom-input-number{
  position: relative;
  width: 100%;
  color: var(--color-aplha-8);

}
.drag-label{
  width: 20px;
  padding: 4px 0;
  line-height: 1rem;
  text-align: center;
  color: rgb(43, 153, 255);
  -webkit-user-select: none;
  user-select: none;
  opacity: .6;
  text-transform: capitalize;
}
.custom-input-label{
  position: absolute;
  top: 0;
  cursor: ew-resize;
  user-select: none;
  height: 100%;
}
.custom-input{
  appearance: none;
  padding: 4px 8px;
  width: 100%;
  outline: none;
  background: var(--color-aplha-05);
  border-radius: 8px;
  color: var(--color-aplha-5);
  line-height: 1rem;
  cursor: default;
  &:hover{
    background-color: var(--color-aplha-09);
  }
}
.custom-input-number .custom-input{
  padding-left: 16px;
  padding-right: 4px;
}
//.drag-label{
//  cursor: url('@/assets/svg_icon/leftofrightArrow.svg'), auto;
//}
</style>
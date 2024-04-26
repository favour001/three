<template>
  <div class="silder">
      <div class="track-container">
        <div class="track">
          <div class="thumb-container" :style="{'left':`${left}%`}">
            <div class="thumb thumb-full" @mousedown="mousedown">
              <div class="input-container">
                <input ref="range" type="range" :value="inputValue" :min="min" :max="max" :step="step">
              </div>
            </div>
          </div>
        </div>
        <div class="background">
          <div class="background-container" :style="{'--from':`${left}%`}"></div>
        </div>
      </div>
  </div>
</template>
<script setup lang="ts">
import {onMounted, ref, watch} from 'vue'
import { roundToTwo } from '@/utils/util.js'
const props = defineProps({
  max:Number,
  min:Number,
  step:Number,
  value: Number,
  amplitude:Number
})
const emit = defineEmits(['updateValue']);
const range = ref();
const left = ref(0)
const percentage = ref(0)
let startX,lastX,isFocused = false,isSelected = false;
const inputValue = ref(props.value)

watch(props,(newVal,oldVal)=>{
  inputValue.value = newVal.value
  updateValue(newVal.value)
})

const changeInputValue = (lastX,currentX) => {
  let value = roundToTwo(inputValue.value + (currentX - lastX) * props.step * props.amplitude)
  if (props?.max && value > props.max) {
    value = props.max
  }
  if ('min' in props && value < props.min) {
    value = props.min
  }
  return value
}

const handleInputValue = (event) => {
  let {clientX} = event;
  const currentX = clientX.toFixed(3);
  inputValue.value = changeInputValue(lastX ? lastX : startX, currentX)
  updateValue(inputValue.value)
  lastX = currentX
}

const mousedown = (event) => {
  let { clientX } = event;
  startX = clientX.toFixed(3)
  document.onmousemove = handleInputValue
  document.onmouseup = () => {
    lastX = null
    document.onmousemove = null
  }
}

const updateValue = (value) => {
  percentage.value = (props.min < 0 ? (Math.abs(props.min) + value) : value) / (props.max - props.min)
  left.value =  parseFloat((percentage.value * 100).toFixed(3))
  emit('updateValue', { value: inputValue.value});
}
onMounted(() => {
  updateValue(props.value)
})
</script>
<style scoped lang="scss">
.track-container{
  --size-2: 16px;
  position: relative;
  z-index: 3;
  height: 24px;
  touch-action: none;
  width: 100%;
  border-radius: var(--radius-1);
  cursor: ew-resize;
}
.track{
  --size-2: 16px;
  position: relative;
  margin: 0 calc(var(--size-2)* .5);
  width: calc(100% - var(--size-2));
  height: 100%;
}
.thumb-container{
  --size-2: 16px;
  position: absolute;
  top: 0;
  bottom: 0;
  width: var(--size-2);
  z-index: 4;
  transform: translate(-50%);
}
.thumb{
  --size-2: 16px;
  background-color: transparent;
  width: var(--size-2);
  border-radius: var(--radius-1);
  position: absolute;
  top: 0;
  bottom: 0;
  border: 2px solid white;
  box-shadow: 0 0 2px #0006;
}
.thumb-full{
  border: none;
  background-color: var(--color-input-range-slider);
  &:hover {
    background-color: #787878;
  }
}
.input-container{
  border: 0px;
  clip: rect(0px, 0px, 0px, 0px);
  clip-path: inset(50%);
  height: 1px;
  margin: 0px -1px -1px 0px;
  overflow: hidden;
  padding: 0px;
  position: absolute;
  width: 1px;
  white-space: nowrap;
}
.background{
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
  .background-container{
    border-radius: var(--radius-1);
    position: absolute;
    left: 0;
    right: 0;
    top: 0;
    bottom: 0;
    z-index: 1;
    pointer-events: none;
    background: var(--color-aplha-05);
    --from: 0%;
    --to: 100%;
    --hue: 180;
    --saturation: 100%;
    --lightness: 50%;
    &:before,&:after{
      content: "";
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      border-radius: var(--radius-1);
    }
    &:after{
      z-index: 2;
    }
    &:after{
      background: linear-gradient(to right, rgba(255, 255, 255, .07) var(--from), rgba(255, 255, 255, .07) var(--from), rgba(255, 255, 255, 0) var(--from), rgba(255, 255, 255, 0) 100%);
    }
  }
}
</style>